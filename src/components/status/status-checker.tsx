"use client";

// /status's form and answer (docs/02 → "Status"). The page is static; this part asks the server
// (checkStatus) and shows the five steps, the details the family may see, and the PDF buttons
// opened by the access token. "?reg=" (the success page's link) fills the number after the page
// has loaded, so the form itself is part of the static page. Turnstile loads when the family first
// touches the form (the form is in the first screen). The answer takes focus so a screen reader reads it.
import { CircleCheckIcon, CircleDotIcon, CircleIcon, CircleMinusIcon, CircleSlashIcon, DownloadIcon, FileTextIcon, RotateCcwIcon } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";

import { checkStatus, type CheckResult, type StatusView } from "@/actions/check-status";
import { TurnstileBox, type TurnstileHandle } from "@/components/apply/turnstile-box";
import { Field, type FieldWords } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/status-badge";
import type { StatusPageContent } from "@/lib/content/schemas";
import { timeline, type StepState } from "@/lib/status-timeline";
import { cn } from "@/lib/utils";

const MIN_FILL_MS = 3000;

type Words = Pick<StatusPageContent, "reg_no" | "mobile" | "submit" | "pending" | "result" | "steps" | "notes"> & {
  required: string;
  turnstile: string;
  failed: string;
  pdf_application: string;
};

const STEP_LOOK: Record<StepState, { icon: typeof CircleIcon; className: string }> = {
  done: { icon: CircleCheckIcon, className: "text-success" },
  current: { icon: CircleDotIcon, className: "text-primary" },
  upcoming: { icon: CircleIcon, className: "text-muted" },
  stopped: { icon: CircleSlashIcon, className: "text-heading" },
  skipped: { icon: CircleMinusIcon, className: "text-muted" },
};

function Steps({ view, words }: { view: StatusView; words: Words }) {
  const states = timeline(view.status, view.had_exam);
  return (
    <section aria-labelledby="steps-title" className="flex flex-col gap-4">
      <h3 id="steps-title" className="text-2xl">{words.steps.heading}</h3>
      <ol className="flex flex-col">
        {words.steps.items.map((name, i) => {
          const state = states[i];
          const { icon: Icon, className } = STEP_LOOK[state];
          const last = i === words.steps.items.length - 1;
          return (
            <li key={name} aria-current={state === "current" ? "step" : undefined} className="relative flex gap-3 pb-5 last:pb-0">
              {!last && <span aria-hidden className={cn("absolute start-3 top-7 bottom-0 w-0.5 -translate-x-1/2 rtl:translate-x-1/2", state === "done" ? "bg-success" : "bg-line")} />}
              <Icon aria-hidden className={cn("relative size-6 shrink-0 bg-surface", className)} strokeWidth={2} />
              <div className="flex flex-col">
                <span className={cn("text-lg", state === "current" ? "font-bold text-heading" : state === "upcoming" || state === "skipped" ? "text-muted" : "font-medium text-heading")}>{name}</span>
                <span className="text-sm text-muted">{words.steps.state[state]}</span>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Answer({ view, words, onAgain, help }: { view: StatusView; words: Words; onAgain: () => void; help: React.ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const r = words.result;
  const rows: [string, string | null, boolean?][] = [
    [r.department, view.department],
    [r.applied, view.applied],
    [r.exam, view.exam],
    [r.venue, view.venue],
    [r.marks, view.marks],
    [r.assigned_class, view.assigned_class],
    [r.deadline, view.deadline],
    [r.admission_no, view.admission_no, true],
    [r.cancel_reason, view.cancel_reason],
  ];
  const resultPdf = view.result_published && ["passed", "failed", "admitted"].includes(view.status);
  return (
    <div className="flex flex-col gap-8 rounded-lg bg-surface p-5 ring-1 ring-line md:p-8">
      <div className="flex flex-col gap-3">
        <h2 ref={heading} tabIndex={-1} className="text-5xl outline-none">{view.student_name}</h2>
        <p dir="ltr" className="text-start font-mono text-lg font-semibold text-body">{view.reg_no}</p>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-md text-muted">{r.current}:</span>
          <StatusBadge status={view.status} label={view.status_label} audience="family" />
        </div>
        <p className="text-lg text-body">{words.notes[view.status]}</p>
      </div>

      <Steps view={view} words={words} />

      <dl className="grid gap-x-6 gap-y-4 md:grid-cols-2">
        {rows
          .filter(([, v]) => v)
          .map(([label, value, latin]) => (
            <div key={label} className="flex flex-col gap-0.5">
              <dt className="text-sm text-muted">{label}</dt>
              <dd dir={latin ? "ltr" : undefined} className="text-start text-lg font-medium text-heading">{value}</dd>
            </div>
          ))}
      </dl>

      <div className="flex flex-col gap-3 md:flex-row md:flex-wrap">
        <a href={`/api/pdf/application/${view.token}`} className={buttonVariants({ variant: resultPdf ? "outline" : "primary" })}>
          <FileTextIcon aria-hidden className="size-5" />
          {words.pdf_application}
        </a>
        {resultPdf && (
          <a href={`/api/pdf/result/${view.token}`} className={buttonVariants()}>
            <DownloadIcon aria-hidden className="size-5" />
            {r.pdf_result}
          </a>
        )}
        <Button variant="ghost" onClick={onAgain}>
          <RotateCcwIcon aria-hidden />
          {r.again}
        </Button>
      </div>
      <div className="flex flex-col items-center gap-2 border-t border-line pt-6 text-center">{help}</div>
    </div>
  );
}

export function StatusChecker({ words, field, turnstileSiteKey, help }: { words: Words; field: FieldWords; turnstileSiteKey: string; help: React.ReactNode }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [view, setView] = useState<StatusView | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const startedAt = useRef(0);
  const turnstile = useRef<TurnstileHandle>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const regRef = useRef<HTMLInputElement>(null);

  // The fields are uncontrolled: "?reg=" is written straight into the input once the page runs.
  useEffect(() => {
    startedAt.current = Date.now();
    const reg = new URLSearchParams(window.location.search).get("reg");
    if (reg && /^[A-Za-z0-9-]{1,20}$/.test(reg) && regRef.current && !regRef.current.value) regRef.current.value = reg.toUpperCase();
  }, [view]);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    setMessage(null);
    const data = new FormData(formRef.current!);
    const errs: Record<string, string> = {};
    if (!String(data.get("reg_no") ?? "").trim()) errs.reg_no = words.required;
    if (!String(data.get("mobile") ?? "").trim()) errs.mobile = words.required;
    setErrors(errs);
    if (Object.keys(errs).length) {
      formRef.current?.querySelector<HTMLInputElement>(`[name="${Object.keys(errs)[0]}"]`)?.focus();
      return;
    }
    if (!token) {
      setMessage(words.turnstile);
      return;
    }
    data.set("started_at", String(startedAt.current));
    startTransition(async () => {
      const wait = MIN_FILL_MS + 200 - (Date.now() - startedAt.current);
      if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
      let result: CheckResult;
      try {
        result = await checkStatus(data);
      } catch {
        result = { status: "error", message: words.failed };
      }
      turnstile.current?.reset();
      if (result.status === "found") setView(result.view);
      else if (result.status === "invalid") {
        setErrors(result.errors);
        formRef.current?.querySelector<HTMLInputElement>(`[name="${Object.keys(result.errors)[0]}"]`)?.focus();
      } else setMessage(result.message);
    });
  }

  if (view) {
    return (
      <Answer
        view={view}
        words={words}
        help={help}
        onAgain={() => setView(null)}
      />
    );
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex flex-col gap-6 rounded-lg bg-surface p-5 ring-1 ring-line md:p-8">
      <Field label={words.reg_no.label} hint={words.reg_no.hint} required words={field} error={errors.reg_no}>
        {(c) => (
          <Input
            {...c}
            name="reg_no"
            dir="ltr"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={20}
            ref={regRef}
            defaultValue=""
            className="text-start font-mono"
          />
        )}
      </Field>
      <Field label={words.mobile.label} hint={words.mobile.hint} required words={field} error={errors.mobile}>
        {(c) => (
          <Input {...c} name="mobile" type="tel" inputMode="tel" dir="ltr" autoComplete="tel-national" maxLength={20} defaultValue="" className="text-start" />
        )}
      </Field>

      {/* Bot check (docs/06-SECURITY.md): a field people never see. The time check is startedAt. */}
      <div aria-hidden className="absolute -start-[9999px] h-px w-px overflow-hidden">
        <label>
          website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <TurnstileBox ref={turnstile} siteKey={turnstileSiteKey} onToken={setToken} action="status" onFirstTouch />
      {message && (
        <p role="alert" className="rounded-lg bg-error-bg p-4 font-medium text-error ring-1 ring-error">
          {message}
        </p>
      )}
      <Button type="submit" loading={pending} className="w-full md:w-auto md:self-start">
        {pending ? words.pending : words.submit}
      </Button>
    </form>
  );
}
