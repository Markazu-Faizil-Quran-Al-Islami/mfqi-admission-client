"use client";

// The admission form (docs/02-SITE-STRUCTURE.md → "Admission form"; the merged form of
// 2026-12-13). Seven numbered sections in the order of content/form.json, a progress strip that
// jumps to them, one Zod schema on blur and on submit (src/lib/forms/schema.ts), an error summary
// that focuses the first wrong field, a draft kept in sessionStorage (not the photo), Turnstile,
// and the Server Action. Every word arrives as a prop from content/.
import { CheckIcon, CircleAlertIcon } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, useTransition } from "react";

import { submitApplication, type SubmitResult } from "@/actions/submit-application";
import { Field } from "@/components/forms/field";
import { buttonVariants } from "@/components/ui/button-variants";
import { fieldControl } from "@/components/ui/field-control";
import { NativeSelect } from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";
import { toBn } from "@/lib/digits";
import { fieldErrors, makeApplicationSchema, type FormWords } from "@/lib/forms/schema";
import { cn } from "@/lib/utils";

import { DateOfBirth, FieldError, MobileInput, PhotoPicker, RadioCards } from "./controls";
import { TurnstileBox, type TurnstileHandle } from "./turnstile-box";

type FieldDef = {
  column: string;
  label?: string;
  label_ar?: string;
  required: boolean;
  required_when?: string;
  max?: number;
  /** A sample value in the empty field (content/form.json); never the label, never a value. */
  placeholder?: string;
  hint?: string;
  options?: { value: string; label: string }[] | string[];
  confirm?: { label: string; placeholder: string };
  same_as_mobile_checkbox?: string;
};
type Section = { id: string; title: string; title_ar?: string; same_as_permanent_checkbox?: string; fields: FieldDef[] };

export type AdmissionFormText = {
  sections: Section[];
  messages: FormWords & {
    photo_type: string;
    photo_unreadable: string;
    turnstile: string;
    server: { failed: string };
  };
  ui: {
    progress_label: string;
    date_parts: { day: string; month: string; year: string };
    age: string;
    photo: { choose: string; replace: string; remove: string; hint: string };
    noscript: string;
  };
  submit_button: string;
  submit_pending: string;
  error_summary: string;
  closed_title: string;
};

type Props = {
  text: AdmissionFormText;
  fieldWords: { required: string; optional: string; errorPrefix: string };
  choose: string;
  close: string;
  departments: { id: string; name: string; classes: { id: string; name: string }[] }[];
  divisions: { name: string; districts: string[] }[];
  pledge: { link: string; titles: { student: string; guardian: string }; consent: { student: string; guardian: string }; lists: { student: React.ReactNode; guardian: React.ReactNode } };
  turnstileSiteKey: string;
  closed: { message: string; notice: React.ReactNode };
};

type Controlled = {
  department: string;
  classLevel: string;
  place: { perm_division: string; perm_district: string; pres_division: string; pres_district: string };
  samePresent: boolean;
  sameMobile: boolean;
  mobiles: { guardian_mobile: string; guardian_mobile_confirm: string; whatsapp: string };
  dob: { day: string; month: string; year: string };
};
const EMPTY: Controlled = {
  department: "",
  classLevel: "",
  place: { perm_division: "", perm_district: "", pres_division: "", pres_district: "" },
  samePresent: false,
  sameMobile: false,
  mobiles: { guardian_mobile: "", guardian_mobile_confirm: "", whatsapp: "" },
  dob: { day: "", month: "", year: "" },
};

const DRAFT_KEY = "mfqi-apply-draft";
/** The server ignores a form sent within 3 seconds of appearing (docs/06-SECURITY.md). */
const MIN_FILL_MS = 3000;
const noSubscription = () => () => {};
/** Not kept in the draft: the bot checks, the Turnstile token and the confirmation of the mobile. */
const NOT_IN_DRAFT = new Set(["website", "started_at", "cf-turnstile-response"]);
const SECTION_NUMBER = (i: number) => toBn(i + 1);

/** Where focus goes for a field's error: the first control of the field. */
const focusTarget = (key: string) => (key === "date_of_birth" ? "dob_day" : key);

export function AdmissionForm({ text, fieldWords, choose, close, departments, divisions, pledge, turnstileSiteKey, closed }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const turnstile = useRef<TurnstileHandle>(null);
  // When the form appeared, for the 3-second bot check. A ref, not a hidden input: React resets a
  // hidden input's value on re-render.
  const startedAt = useRef(0);
  // false in the prerendered HTML and until React has hydrated: the submit button waits, so an
  // early tap or Enter never sends the form the browser's own way (a GET with the answers in the
  // address).
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);
  const [pending, startTransition] = useTransition();

  const def = useCallback(
    (column: string) => text.sections.flatMap((s) => s.fields).find((f) => f.column === column) as FieldDef,
    [text.sections],
  );
  const relations = useMemo(() => (def("guardian_relation").options ?? []) as string[], [def]);
  const withClasses = useMemo(() => new Set(departments.filter((d) => d.classes.length > 0).map((d) => d.id)), [departments]);
  const schema = useMemo(
    () => makeApplicationSchema({ words: text.messages, divisions, relations, departmentsWithClasses: withClasses }),
    [text.messages, divisions, relations, withClasses],
  );

  // Controlled parts: what other fields depend on, and the fields that format while typing. One
  // state object, so the saved draft comes back in one update.
  const [ctl, setCtl] = useState<Controlled>(EMPTY);
  const { department, classLevel, place, samePresent, sameMobile, mobiles, dob } = ctl;
  const set = <K extends keyof Controlled>(key: K) => (value: Controlled[K] | ((prev: Controlled[K]) => Controlled[K])) =>
    setCtl((c) => ({ ...c, [key]: typeof value === "function" ? (value as (p: Controlled[K]) => Controlled[K])(c[key]) : value }));
  const [setDepartment, setClassLevel, setPlace, setSamePresent, setSameMobile, setMobiles, setDob] = [
    set("department"), set("classLevel"), set("place"), set("samePresent"), set("sameMobile"), set("mobiles"), set("dob"),
  ];
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Set<string>>(new Set());
  const [submitted, setSubmitted] = useState(false);
  // The error summary: the fields in page order at the last failed submit; each line shows the
  // field's current error and leaves once the field is right.
  const [summaryOrder, setSummaryOrder] = useState<string[]>([]);
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [isClosed, setIsClosed] = useState(false);

  const classes = departments.find((d) => d.id === department)?.classes ?? [];
  const districtsOf = (division: string) => divisions.find((d) => d.name === division)?.districts ?? [];

  /** Runs the schema over the whole form; returns the errors of every field. */
  const check = useCallback((): Record<string, string> => {
    const form = formRef.current;
    if (!form) return {};
    const values: Record<string, string> = {};
    for (const [k, v] of new FormData(form).entries()) if (typeof v === "string") values[k] = v;
    const r = schema.safeParse(values);
    const out = r.success ? {} : fieldErrors(r.error);
    if (photoError) out.photo = photoError;
    setErrors(out);
    return out;
  }, [schema, photoError]);

  const touch = useCallback(
    (key: string) => {
      // Passing through an empty field you never typed in does not turn it red; the submit
      // pass will. A choice (radio, select) or any typed text counts.
      const values = formRef.current ? new FormData(formRef.current) : null;
      const answered = key === "date_of_birth" ? ["dob_day", "dob_month", "dob_year"].some((k) => values?.get(k)) : Boolean(values?.get(key));
      setTouched((t) => (t.has(key) || !answered ? t : new Set(t).add(key)));
      check();
    },
    [check],
  );
  const shown = (key: string) => (submitted || touched.has(key) ? errors[key] : undefined);

  /** Brings a field into view below the sticky header and progress strip, then focuses it. */
  const goTo = useCallback((key: string) => {
    const form = formRef.current;
    const wrapper = form?.querySelector<HTMLElement>(`[data-key="${key}"]`);
    const target = document.getElementById(focusTarget(key)) ?? form?.querySelector<HTMLElement>(`[name="${key}"]`);
    wrapper?.scrollIntoView({ block: "start" });
    (target?.querySelector?.<HTMLElement>("input") ?? target)?.focus({ preventScroll: Boolean(wrapper) });
  }, []);

  // The section in view, marked in the progress strip (and scrolled into view inside it on phones).
  const [active, setActive] = useState<string | null>(null);
  const stripRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const sections = text.sections.map((s) => document.getElementById(`section-${s.id}`)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id.replace("section-", ""));
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [text.sections]);
  useEffect(() => {
    const strip = stripRef.current;
    const chip = active ? strip?.querySelector<HTMLElement>(`[data-chip="${active}"]`) : null;
    if (!strip || !chip || strip.scrollWidth <= strip.clientWidth) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    strip.scrollTo({ left: chip.offsetLeft - 16, behavior: smooth ? "smooth" : "auto" });
  }, [active]);

  // On load: the start time for the bot check, the saved draft, and a first check (for the strip).
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    startedAt.current = Date.now();
    try {
      const draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "{}") as Record<string, string>;
      for (const [k, v] of Object.entries(draft)) {
        const el = form.elements.namedItem(k);
        if (el instanceof RadioNodeList) el.value = v;
        else if (el instanceof HTMLInputElement && el.type === "checkbox") el.checked = v === "on";
        else if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) el.value = v;
      }
      if (Object.keys(draft).length === 0) return;
      // The draft lives in sessionStorage, which exists only after hydration: one update, once.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCtl({
        department: draft.department_id ?? "",
        classLevel: draft.class_level_id ?? "",
        place: {
          perm_division: draft.perm_division ?? "",
          perm_district: draft.perm_district ?? "",
          pres_division: draft.pres_division ?? "",
          pres_district: draft.pres_district ?? "",
        },
        samePresent: draft.same_as_permanent === "on",
        sameMobile: draft.same_as_mobile === "on",
        mobiles: {
          guardian_mobile: draft.guardian_mobile ?? "",
          guardian_mobile_confirm: draft.guardian_mobile_confirm ?? "",
          whatsapp: draft.whatsapp ?? "",
        },
        dob: { day: draft.dob_day ?? "", month: draft.dob_month ?? "", year: draft.dob_year ?? "" },
      });
    } catch {
      // A broken or blocked sessionStorage only loses the draft.
    }
  }, []);

  // Keep the draft (not the photo, not the bot fields) as the visitor types.
  const saveDraft = useCallback(() => {
    const form = formRef.current;
    if (!form) return;
    const draft: Record<string, string> = {};
    for (const [k, v] of new FormData(form).entries()) if (typeof v === "string" && !NOT_IN_DRAFT.has(k)) draft[k] = v;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Private mode or a full storage: the form still works without the draft.
    }
  }, []);
  useEffect(() => {
    const id = setTimeout(saveDraft, 300);
    return () => clearTimeout(id);
  });

  // Re-check after a controlled value changes, once the visitor has touched the form.
  useEffect(() => {
    if (submitted || touched.size > 0) check();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctl, photoError]);

  const label = (key: string) => {
    if (key === "date_of_birth") return def("date_of_birth").label ?? "";
    if (key === "guardian_mobile_confirm") return def("guardian_mobile").confirm?.label ?? "";
    if (key === "photo") return def("photo_path").label ?? "";
    // A pledge is named in the summary by its title, not by its whole consent sentence.
    return def(key)?.label ?? (key === "student_pledge" ? pledge.titles.student : key === "guardian_pledge" ? pledge.titles.guardian : key);
  };

  function showErrors(errs: Record<string, string>) {
    const form = formRef.current;
    const order = form
      ? [...form.querySelectorAll<HTMLElement>("[data-key]")].map((el) => el.dataset.key as string)
      : Object.keys(errs);
    const keys = [...order.filter((k) => errs[k]), ...Object.keys(errs).filter((k) => !order.includes(k))];
    setSummaryOrder(keys);
    if (keys.length) requestAnimationFrame(() => goTo(keys[0]));
  }

  const summary = summaryOrder.filter((k) => errors[k]).map((k) => ({ key: k, label: label(k), message: errors[k] }));
  /** The section a field belongs to (the date, the photo and the confirmation have keys of their own). */
  const sectionOf = (key: string) => {
    const column = key === "photo" ? "photo_path" : key === "guardian_mobile_confirm" ? "guardian_mobile" : key;
    return text.sections.findIndex((s) => s.fields.some((f) => f.column === column));
  };
  const summaryGroups = text.sections
    .map((s, i) => ({ section: s, number: SECTION_NUMBER(i), items: summary.filter((it) => sectionOf(it.key) === i) }))
    .filter((g) => g.items.length > 0);
  const sectionsWithErrors = new Set(submitted ? summaryGroups.map((g) => g.section.id) : []);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    setSubmitted(true);
    setServerMessage(null);
    const errs = check();
    if (Object.keys(errs).length) {
      showErrors(errs);
      return;
    }
    setSummaryOrder([]);
    if (!token) {
      setServerMessage(text.messages.turnstile);
      return;
    }
    const data = new FormData(formRef.current!);
    data.set("started_at", String(startedAt.current));
    if (photo) data.set("photo", new File([photo], "photo.jpg", { type: "image/jpeg" }));
    startTransition(async () => {
      // A person who reloads (the draft comes back) and sends at once would be taken for a bot
      // and silently ignored: wait out the rest of the 3 seconds first.
      const wait = MIN_FILL_MS + 200 - (Date.now() - startedAt.current);
      if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
      let result: SubmitResult;
      try {
        result = await submitApplication(data);
      } catch {
        result = { status: "error", message: text.messages.server.failed };
      }
      if (result.status === "ok" || result.status === "ignored") {
        try {
          sessionStorage.removeItem(DRAFT_KEY);
          if (result.status === "ok") sessionStorage.setItem(`mfqi-reg-${result.token}`, result.regNo);
        } catch {
          // The success page asks the server for the number when it is not here.
        }
        window.location.assign(result.status === "ok" ? `/apply/success?token=${result.token}` : "/apply/success");
        return;
      }
      turnstile.current?.reset();
      if (result.status === "closed") setIsClosed(true);
      else if (result.status === "invalid") {
        setErrors(result.errors);
        showErrors(result.errors);
      } else {
        setServerMessage(result.message);
        if (result.field) setErrors((x) => ({ ...x, [result.field as string]: result.message }));
      }
    });
  }

  // The server answered "closed" to a form opened earlier: the page becomes the closed page, so
  // the parts above the form that only belong to an open registration hide too (the pill, the
  // intro, the steps, what to keep ready: data-open-only, globals.css), and the page goes back to
  // its top, where the header and the closed notice now stand together.
  useEffect(() => {
    if (!isClosed) return;
    const root = document.documentElement;
    root.dataset.applyClosed = "";
    window.scrollTo({ top: 0 });
    return () => {
      delete root.dataset.applyClosed;
    };
  }, [isClosed]);

  if (isClosed) return <>{closed.notice}</>;

  // ---- rendering helpers -------------------------------------------------------------------
  const text1 = (column: string, extra: { autoComplete?: string; className?: string; inputMode?: "text" | "numeric" } = {}) => {
    const f = def(column);
    return (
      <div data-key={column} className={extra.className}>
        <Field id={column} label={f.label ?? ""} labelAr={f.label_ar} hint={f.hint} error={shown(column)} required={f.required} words={fieldWords}>
          {(c) => (
            <input
              {...c}
              name={column}
              type={column === "email" ? "email" : "text"}
              inputMode={extra.inputMode}
              autoComplete={extra.autoComplete ?? "off"}
              placeholder={f.placeholder}
              maxLength={f.max ? f.max + 20 : undefined}
              onBlur={() => touch(column)}
              className={cn(fieldControl, "h-12")}
            />
          )}
        </Field>
      </div>
    );
  };

  /** A select; with no value and onChange it is left to the browser (its value comes from the draft). */
  const select = (column: string, options: { value: string; label: string }[], value?: string, onChange?: (v: string) => void, required = true, className?: string) => {
    const f = def(column);
    return (
      <div data-key={column} className={className}>
        <Field id={column} label={f.label ?? ""} labelAr={f.label_ar} error={shown(column)} required={required} words={fieldWords}>
          {(c) => (
            <NativeSelect
              {...c}
              name={column}
              {...(onChange ? { value, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value) } : { defaultValue: "" })}
              onBlur={() => touch(column)}
            >
              <option value="">{choose}</option>
              {options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </NativeSelect>
          )}
        </Field>
      </div>
    );
  };

  const address = (prefix: "perm" | "pres") => {
    const div = place[`${prefix}_division`];
    return (
      <div className="grid gap-5 md:grid-cols-2">
        {select(
          `${prefix}_division`,
          divisions.map((d) => ({ value: d.name, label: d.name })),
          div,
          (v) => setPlace((p) => ({ ...p, [`${prefix}_division`]: v, [`${prefix}_district`]: "" })),
          true,
        )}
        {select(
          `${prefix}_district`,
          districtsOf(div).map((d) => ({ value: d, label: d })),
          place[`${prefix}_district`],
          (v) => setPlace((p) => ({ ...p, [`${prefix}_district`]: v })),
          true,
        )}
        {text1(`${prefix}_upazila`)}
        {text1(`${prefix}_post_office`)}
        {text1(`${prefix}_address`, { className: "md:col-span-2", autoComplete: "street-address" })}
      </div>
    );
  };

  const checkbox = (name: string, labelText: string, checked: boolean, onChange: (v: boolean) => void) => (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium text-body">
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="size-5 shrink-0 accent-(--color-primary)"
      />
      {labelText}
    </label>
  );

  const sectionDone = (s: Section) => {
    const keys = s.fields.map((f) => (f.column === "date_of_birth" ? "date_of_birth" : f.column));
    if (s.id === "guardian") keys.push("guardian_mobile_confirm");
    return touched.size > 0 && keys.every((k) => !errors[k]) && keys.some((k) => touched.has(k) || submitted);
  };

  const sectionContent: Record<string, React.ReactNode> = {
    type: (
      <div className="grid gap-5 md:grid-cols-2">
        {(["admission_type", "residency"] as const).map((col) => (
          <div key={col} data-key={col}>
            <RadioCards
              name={col}
              legend={def(col).label ?? ""}
              options={def(col).options as { value: string; label: string }[]}
              required
              error={shown(col)}
              words={fieldWords}
              onBlur={() => touch(col)}
            />
          </div>
        ))}
        {select("department_id", departments.map((d) => ({ value: d.id, label: d.name })), department, (v) => {
          setDepartment(v);
          setClassLevel("");
        }, true)}
        {classes.length > 0 && select("class_level_id", classes.map((c) => ({ value: c.id, label: c.name })), classLevel, setClassLevel, true)}
      </div>
    ),
    student: (
      <div className="grid gap-5 md:grid-cols-2">
        {text1("student_name", { className: "md:col-span-2", autoComplete: "off" })}
        <div data-key="date_of_birth">
          <Field id="dob_day" label={def("date_of_birth").label ?? ""} labelAr={def("date_of_birth").label_ar} error={shown("date_of_birth")} required words={fieldWords}>
            {(c) => (
              <DateOfBirth
                parts={dob}
                onChange={setDob}
                onBlur={() => touch("date_of_birth")}
                labels={text.ui.date_parts}
                ageWord={text.ui.age}
                invalid={Boolean(c["aria-invalid"])}
                describedBy={c["aria-describedby"]}
              />
            )}
          </Field>
        </div>
        {text1("birth_reg_no", { inputMode: "numeric" })}
        <div data-key="photo" className="md:col-span-2">
          <Field id="photo" label={def("photo_path").label ?? ""} labelAr={def("photo_path").label_ar} hint={text.ui.photo.hint} error={photoError ?? undefined} required={false} words={fieldWords}>
            {(c) => (
              <PhotoPicker
                photo={photo}
                onPhoto={setPhoto}
                words={{ ...text.ui.photo, photo_type: text.messages.photo_type, photo_unreadable: text.messages.photo_unreadable }}
                error={photoError ?? undefined}
                onError={setPhotoError}
                control={c}
              />
            )}
          </Field>
        </div>
        {text1("father_name")}
        {text1("father_occupation")}
        {text1("mother_name")}
        {text1("mother_occupation")}
      </div>
    ),
    guardian: (
      <div className="grid gap-5 md:grid-cols-2">
        {text1("guardian_name", { autoComplete: "name" })}
        {select("guardian_relation", relations.map((r) => ({ value: r, label: r })))}
        {(["guardian_mobile", "guardian_mobile_confirm"] as const).map((key) => (
          <div key={key} data-key={key}>
            <Field
              id={key}
              label={key === "guardian_mobile" ? def(key).label ?? "" : def("guardian_mobile").confirm?.label ?? ""}
              labelAr={key === "guardian_mobile" ? def(key).label_ar : undefined}
              error={shown(key)}
              required
              words={fieldWords}
            >
              {(c) => (
                <MobileInput
                  name={key}
                  value={mobiles[key]}
                  placeholder={key === "guardian_mobile" ? def(key).placeholder : def("guardian_mobile").confirm?.placeholder}
                  onChange={(v) => setMobiles((m) => ({ ...m, [key]: v }))}
                  onBlur={() => touch(key)}
                  control={c}
                />
              )}
            </Field>
          </div>
        ))}
        <div className="flex flex-col gap-2 md:col-span-2">
          {checkbox("same_as_mobile", def("whatsapp").same_as_mobile_checkbox ?? "", sameMobile, setSameMobile)}
          {!sameMobile && (
            <div data-key="whatsapp" className="md:max-w-[calc(50%-0.625rem)]">
              <Field id="whatsapp" label={def("whatsapp").label ?? ""} error={shown("whatsapp")} required words={fieldWords}>
                {(c) => (
                  <MobileInput
                    name="whatsapp"
                    value={mobiles.whatsapp}
                    placeholder={def("whatsapp").placeholder}
                    onChange={(v) => setMobiles((m) => ({ ...m, whatsapp: v }))}
                    onBlur={() => touch("whatsapp")}
                    control={c}
                  />
                )}
              </Field>
            </div>
          )}
        </div>
        {text1("email", { className: "md:col-span-2", autoComplete: "email" })}
      </div>
    ),
    permanent_address: address("perm"),
    present_address: (
      <div className="flex flex-col gap-4">
        {checkbox(
          "same_as_permanent",
          text.sections.find((s) => s.id === "present_address")?.same_as_permanent_checkbox ?? "",
          samePresent,
          setSamePresent,
        )}
        {!samePresent && address("pres")}
      </div>
    ),
    education: (
      <div className="grid gap-5 md:grid-cols-2">
        {text1("prev_institution", { className: "md:col-span-2" })}
        {text1("prev_institution_address", { className: "md:col-span-2" })}
        {text1("last_class_studied")}
        {text1("last_exam_result")}
      </div>
    ),
    pledges: (
      <div className="flex flex-col gap-4">
        {(["student", "guardian"] as const).map((who) => (
          <PledgeCheck
            key={who}
            name={`${who}_pledge`}
            consent={pledge.consent[who]}
            link={pledge.link}
            href={`/pledges#${who}`}
            list={pledge.lists[who]}
            close={close}
            error={shown(`${who}_pledge`)}
            errorPrefix={fieldWords.errorPrefix}
            onChange={() => touch(`${who}_pledge`)}
          />
        ))}
      </div>
    ),
  };

  return (
    // minmax(0, 1fr): the progress strip's row scrolls inside itself instead of widening the page.
    // From xl the form sits on the intro's 760px column and the strip in the margin to its left.
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,47.5rem)_minmax(0,1fr)] xl:gap-x-4">
      {/* The progress strip: a row of chips under the header on phones, a list beside the form
          from 1101px. Each chip jumps to its section and is checked once the section is right. */}
      <nav
        aria-label={text.ui.progress_label}
        className="sticky top-15 z-10 -mx-4 border-y border-line bg-page/95 px-4 py-2 backdrop-blur-sm md:-mx-8 md:top-20 md:px-8 xl:col-start-1 xl:row-start-1 xl:top-28 xl:mx-0 xl:w-48 xl:self-start xl:justify-self-end xl:border-0 xl:bg-transparent xl:p-0 xl:backdrop-blur-none"
      >
        <ol ref={stripRef} className="relative flex gap-2 overflow-x-auto xl:flex-col xl:gap-1 xl:overflow-visible">
          {text.sections.map((s, i) => {
            const wrong = sectionsWithErrors.has(s.id);
            const done = !wrong && sectionDone(s);
            const current = active === s.id;
            return (
              <li key={s.id} data-chip={s.id} className="shrink-0">
                <a
                  href={`#section-${s.id}`}
                  aria-current={current ? "step" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-2 rounded-full px-3 text-md font-medium whitespace-nowrap text-body transition-colors hover:bg-surface-muted xl:rounded-md xl:whitespace-normal",
                    current && "bg-surface font-semibold text-heading ring-1 ring-line",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "flex size-6 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                      wrong
                        ? "bg-error text-inverse"
                        : done
                          ? "bg-success text-inverse"
                          : current
                            ? "bg-selected text-on-selected"
                            : "bg-surface-muted text-heading ring-1 ring-line",
                    )}
                  >
                    {wrong ? (
                      <CircleAlertIcon className="size-3.5" strokeWidth={3} />
                    ) : done ? (
                      <CheckIcon className="size-3.5" strokeWidth={3} />
                    ) : (
                      SECTION_NUMBER(i)
                    )}
                  </span>
                  {s.title}
                </a>
              </li>
            );
          })}
        </ol>
      </nav>

      <form
        ref={formRef}
        method="post"
        noValidate
        onSubmit={onSubmit}
        onChange={saveDraft}
        // Once errors are showing, re-check while typing: a corrected field clears at once, so no
        // message vanishes on blur and moves the page under the next tap.
        onInput={() => {
          if (submitted || touched.size > 0) check();
        }}
        // With the page's 80px scroll padding: a field's label lands just below the header and the
        // strip (xl: below the header alone), when jumped to or tabbed to.
        className="mx-auto flex w-full max-w-reading min-w-0 flex-col gap-6 xl:col-start-2 xl:row-start-1 [&_[data-key]]:scroll-mt-20 xl:[&_[data-key]]:scroll-mt-4 [&_:is(input,select)]:scroll-mt-28 xl:[&_:is(input,select)]:scroll-mt-8"
        aria-describedby={summary.length ? "form-summary" : undefined}>
        <noscript>
          <p className="rounded-lg bg-warning-bg p-4 font-medium text-warning">{text.ui.noscript}</p>
        </noscript>
        {/* Bot check (docs/06-SECURITY.md): a field people never see. The time check is startedAt. */}
        <div aria-hidden className="absolute -start-[9999px] h-px w-px overflow-hidden">
          <label>
            website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
          </label>
        </div>

        {summary.length > 0 && (
          <div id="form-summary" className="flex flex-col gap-3 rounded-lg bg-error-bg p-5 ring-1 ring-error">
            <p role="alert" className="font-bold text-error">
              {text.error_summary}
            </p>
            <ul className="flex flex-col gap-3 text-md text-error">
              {summaryGroups.map((g) => (
                <li key={g.section.id} className="flex flex-col gap-1">
                  <span className="font-semibold">
                    {g.number}. {g.section.title}
                  </span>
                  <ul className="flex list-disc flex-col gap-1 ps-5 marker:text-error">
                    {g.items.map((s) => (
                      <li key={s.key}>
                        <a
                          href={`#${focusTarget(s.key)}`}
                          onClick={(e) => {
                            e.preventDefault();
                            goTo(s.key);
                          }}
                          className="underline underline-offset-2"
                        >
                          {s.label}
                        </a>
                        : {s.message}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        )}

        {text.sections.map((s, i) => (
          <section key={s.id} id={`section-${s.id}`} aria-labelledby={`title-${s.id}`} className="scroll-mt-20 overflow-hidden rounded-lg bg-surface ring-1 ring-line xl:scroll-mt-4">
            <div className="flex items-center justify-between gap-4 border-b border-line bg-surface-muted px-4 py-3 md:px-6">
              <h2 id={`title-${s.id}`} className="flex items-center gap-3 text-2xl">
                <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-selected text-md font-bold text-on-selected">
                  {SECTION_NUMBER(i)}
                </span>
                {s.title}
              </h2>
              {s.title_ar && (
                <span aria-hidden lang="ar" dir="rtl" className="font-arabic-heading text-xl font-bold text-primary max-md:hidden">
                  {s.title_ar}
                </span>
              )}
            </div>
            <div className="p-4 md:p-6">{sectionContent[s.id]}</div>
          </section>
        ))}

        <div className="flex flex-col gap-4">
          <TurnstileBox ref={turnstile} siteKey={turnstileSiteKey} onToken={setToken} />
          {serverMessage && (
            <p role="alert" className="rounded-lg bg-error-bg p-4 font-medium text-error ring-1 ring-error">
              {serverMessage}
            </p>
          )}
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={pending || !hydrated}
              className={cn(buttonVariants({ variant: "primary", size: "lg" }), "w-full md:w-auto md:min-w-72")}
            >
              {pending && <Spinner />}
              {text.submit_button}
            </button>
            <span role="status" className="sr-only">
              {pending ? text.submit_pending : ""}
            </span>
          </div>
        </div>
      </form>
    </div>
  );
}

/** A pledge: the consent checkbox, and a link that opens the pledge in a dialog (a plain link
 * to /pledges without JavaScript). */
function PledgeCheck({
  name,
  consent,
  link,
  href,
  list,
  close,
  error,
  errorPrefix,
  onChange,
}: {
  name: string;
  consent: string;
  link: string;
  href: string;
  list: React.ReactNode;
  close: string;
  error?: string;
  errorPrefix: string;
  onChange: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <div data-key={name} className="flex flex-col gap-2">
      <label
        className={cn(
          "flex cursor-pointer items-start gap-3 rounded-md bg-surface-muted p-4 ring-1 ring-line has-checked:ring-2 has-checked:ring-primary",
          error && "ring-error",
        )}
      >
        <input
          id={name}
          type="checkbox"
          name={name}
          onChange={onChange}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${name}-error` : undefined}
          className="mt-1 size-5 shrink-0 accent-(--color-primary)"
        />
        <span className="text-md text-body">{consent}</span>
      </label>
      <a
        href={href}
        aria-describedby={`pledge-${name.replace("_pledge", "")}-title`}
        onClick={(e) => {
          e.preventDefault();
          const d = dialog.current;
          if (!d) return;
          d.showModal();
          // Start at the pledge's title, not at the close button at its end.
          d.focus();
          d.scrollTop = 0;
        }}
        className="inline-flex min-h-11 items-center self-start font-semibold text-primary underline-offset-4 hover:underline"
      >
        {link}
      </a>
      {error && <FieldError id={`${name}-error`} message={error} prefix={errorPrefix} />}
      <dialog
        ref={dialog}
        tabIndex={-1}
        aria-labelledby={`pledge-${name.replace("_pledge", "")}-title`}
        className="m-auto max-h-[85dvh] w-[min(40rem,calc(100%-2rem))] overflow-auto rounded-lg bg-surface p-0 text-body shadow-lg backdrop:bg-black/50"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div className="flex flex-col gap-4 p-5 pb-0 md:p-7 md:pb-0">{list}</div>
        <div className="sticky bottom-0 flex justify-end border-t border-line bg-surface px-5 py-3 md:px-7">
          <button type="button" onClick={() => dialog.current?.close()} className={buttonVariants({ variant: "outline" })}>
            {close}
          </button>
        </div>
      </dialog>
    </div>
  );
}
