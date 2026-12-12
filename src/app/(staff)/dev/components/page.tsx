// /dev/components — every design-system component in every state, for review (Phase 1R,
// DESIGN.md version 2). A developer tool: its captions are English; the component text is
// real content. It is a 404 when CONTENT_MODE=production and is never indexed.
import { PlayIcon } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Logo } from "@/components/brand/logo";
import { Band } from "@/components/decor/band";
import { LimeBar } from "@/components/decor/lime-bar";
import { Rings } from "@/components/decor/rings";
import { ChoiceField, Field, type FieldWords } from "@/components/forms/field";
import { FormSection } from "@/components/forms/form-section";
import { ThemeSwitch } from "@/components/layout/theme-switch";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { SectionLabel } from "@/components/ui/section-label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  STATUS_LOOK,
  StatusBadge,
  type DisplayStatus,
} from "@/components/ui/status-badge";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { amiri } from "@/fonts/amiri";
import { arefRuqaa, notoNaskhArabic } from "@/fonts/arabic-home";
import { formatDate, toBn } from "@/lib/bn";
import {
  applyPage,
  form,
  home,
  messages,
  pledges,
  sampleDepartments,
  site,
  ui,
} from "@/lib/content";
import { cn } from "@/lib/utils";

import { InteractiveDemos, YearTabs } from "./demos";
import { oldSiteAr } from "./old-site-ar";

// Sample words for the demos: the top of /apply (content/pages/apply.json) and the Bengali home
// page (content/home/bn.json).
const homePage = {
  hero: {
    heading: applyPage.intro.heading,
    text: applyPage.intro.text,
    primary_button: { label: home.bn.ui.apply },
    secondary_button: { label: home.bn.hero.buttons[0] },
  },
  steps: applyPage.steps,
};

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

const COLOR_GROUPS: {
  title: string;
  tokens: [token: string, tailwindName: string][];
}[] = [
  {
    title: "Brand and surfaces",
    tokens: [
      ["--bg-page", "page"],
      ["--bg-surface", "surface"],
      ["--bg-muted", "surface-muted"],
      ["--bg-header", "header"],
      ["--bg-topbar", "topbar"],
      ["--bg-dark", "band"],
      ["--color-primary", "primary"],
      ["--color-primary-hover", "primary-hover"],
      ["--color-action", "action"],
      ["--on-action", "on-action"],
      ["--color-selected", "selected"],
      ["--on-selected", "on-selected"],
      ["--color-lime", "lime"],
      ["--on-lime", "on-lime"],
      ["--color-cyan", "cyan"],
    ],
  },
  {
    title: "Text and lines",
    tokens: [
      ["--text-heading", "heading"],
      ["--text-body", "body"],
      ["--text-muted", "muted"],
      ["--text-inverse", "inverse"],
      ["--text-inverse-muted", "inverse-muted"],
      ["--border", "line"],
      ["--field-border", "field"],
      ["--focus", "focus"],
    ],
  },
  {
    title: "State colors",
    tokens: [
      ["--success", "success"],
      ["--success-bg", "success-bg"],
      ["--warning", "warning"],
      ["--warning-bg", "warning-bg"],
      ["--error", "error"],
      ["--error-bg", "error-bg"],
      ["--info", "info"],
      ["--info-bg", "info-bg"],
    ],
  },
  {
    title: "Chart series (DESIGN.md §10, in legend order)",
    tokens: [
      ["--series-total", "series-total"],
      ["--series-absent", "series-absent"],
      ["--series-passed", "series-passed"],
      ["--series-exam-scheduled", "series-exam-scheduled"],
      ["--series-failed", "series-failed"],
      ["--series-admitted", "series-admitted"],
      ["--series-pending", "series-pending"],
      ["--series-cancelled", "series-cancelled"],
    ],
  },
];

const STATUSES = Object.keys(STATUS_LOOK) as DisplayStatus[];

/** A block of this page; its title is English (a developer tool). */
function Section({
  id,
  title,
  note,
  children,
}: {
  id: string;
  title: string;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col gap-6 border-t border-line pt-12"
    >
      <div className="flex flex-col gap-1">
        <h2 id={id} className="text-4xl">
          {title}
        </h2>
        {note && <p className="max-w-reading text-sm text-muted">{note}</p>}
      </div>
      {children}
    </section>
  );
}

function Caption({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("text-xs font-medium text-muted", className)}>
      {children}
    </p>
  );
}

function Panel({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 rounded-lg bg-surface p-4 ring-1 ring-line md:p-6",
        className,
      )}
    >
      {children}
    </div>
  );
}

export default function ComponentsPage() {
  if (process.env.CONTENT_MODE === "production") notFound();

  const words: FieldWords = {
    required: ui.required,
    optional: ui.optional,
    errorPrefix: ui.error_prefix,
  };
  const all = form.sections.flatMap((s) => s.fields);
  // The fields shown here all have a label in content/form.json; a missing one fails the build.
  const field = (column: string) => {
    const f = all.find((x) => x.column === column);
    if (!f?.label)
      throw new Error(`content/form.json: no labelled field ${column}`);
    return { ...f, label: f.label };
  };
  const studentSection = form.sections.find((s) => s.id === "student")!;
  const name = field("student_name");
  const mobile = field("guardian_mobile");
  const relation = field("guardian_relation");
  const admissionType = field("admission_type");
  const birthRegNo = field("birth_reg_no");
  const dateOfBirth = field("date_of_birth");
  const classLevel = field("class_level_id");
  const department = field("department_id");
  const relationOptions = (relation.options ?? []).map((o) =>
    typeof o === "string" ? { value: o, label: o } : o,
  );
  const typeOptions = (admissionType.options ?? []).map((o) =>
    typeof o === "string" ? { value: o, label: o } : o,
  );
  const departments = sampleDepartments.departments;
  // The name in two lines (DESIGN.md §4): the short name, then the rest.
  const nameLines = [
    site.institution.short_name_bn,
    site.institution.name_bn
      .slice(site.institution.short_name_bn.length)
      .trim(),
  ];
  const sectionTitles = form.sections.slice(0, 3).map((s) => s.title);

  return (
    <div className="flex flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-surface px-4 py-2 text-heading focus:not-sr-only focus:absolute focus:start-2 focus:top-2"
      >
        Skip to content
      </a>

      {/* The public header's look (DESIGN.md §7): --bg-header, the logo and the name in two lines. */}
      <header className="border-b border-line bg-header">
        <div className="mx-auto flex max-w-content items-center justify-between gap-4 px-4 py-3 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Logo alt="" sizes="56px" className="size-12 md:size-14" />
            <div className="flex min-w-0 flex-col">
              <span className="text-3xl leading-tight font-bold text-heading">
                {nameLines[0]}
              </span>
              <span className="text-md text-muted">{nameLines[1]}</span>
            </div>
          </div>
          <ThemeSwitch toDark={ui.theme.to_dark} toLight={ui.theme.to_light} />
        </div>
      </header>

      <main
        id="main"
        className="mx-auto flex w-full max-w-content flex-col gap-12 px-4 py-16 md:px-8 md:py-24"
      >
        <div className="flex flex-col gap-2">
          <h1 className="text-8xl">Design system</h1>
          <p className="max-w-reading text-muted">
            /dev/components · Phase 1R · DESIGN.md version 2. Every component in
            its states. Hover, active and focus-visible need a real pointer or
            keyboard: tab through this page or point at a control. The switch in
            the header changes the mode.
          </p>
        </div>

        <Section
          id="colors"
          title="Colors"
          note="Each swatch paints the token itself, so it shows the value of the current mode."
        >
          {COLOR_GROUPS.map((group) => (
            <div key={group.title} className="flex flex-col gap-3">
              <h3 className="text-lg">{group.title}</h3>
              <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] gap-3">
                {group.tokens.map(([token, tailwindName]) => (
                  <li
                    key={token}
                    className="flex items-center gap-3 rounded-md bg-surface p-2 ring-1 ring-line"
                  >
                    <span
                      aria-hidden
                      className="size-10 shrink-0 rounded-sm ring-1 ring-line"
                      style={{ background: `var(${token})` }}
                    />
                    <span className="flex min-w-0 flex-col">
                      <code className="truncate font-sans text-xs text-heading">
                        {token}
                      </code>
                      <code className="truncate font-sans text-xs text-muted">
                        {tailwindName}
                      </code>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Section>

        <Section
          id="type"
          title="Typography"
          note="Anek Bangla for Bengali and English, weights 400–700. Line height 1.7 for text. Arabic faces: see the right-to-left block."
        >
          <Panel className="gap-5">
            <div>
              <Caption>
                Hero H1 · text-9xl · clamp(38–60px) / 1.25 · 700, the second
                line 400
              </Caption>
              <p className="text-9xl text-heading">
                {nameLines[0]}
                <br />
                <span className="font-normal">{nameLines[1]}</span>
              </p>
            </div>
            <div>
              <Caption>
                Big numeral · text-9xl · 700 · --color-primary · tabular
              </Caption>
              <p className="text-9xl text-primary tabular-nums">{toBn(219)}</p>
            </div>
            <div>
              <Caption>
                H2, and the H1 of an inner page · text-8xl · clamp(30–44px) /
                1.35 · 700
              </Caption>
              <p className="text-8xl text-heading">{form.title}</p>
            </div>
            <div>
              <Caption>
                Stat tile number · text-7xl · 32px / 700 · tabular
              </Caption>
              <p className="text-7xl text-heading tabular-nums">{toBn(1284)}</p>
            </div>
            <div>
              <Caption>
                Hero figure · text-6xl · 30px / 700 · lime on the band (see the
                Arabic block)
              </Caption>
              <p className="text-6xl text-heading">{toBn(98)}</p>
            </div>
            <div>
              <Caption>Panel title · text-5xl · 27px / 700</Caption>
              <p className="text-5xl font-bold text-heading">
                {studentSection.title}
              </p>
            </div>
            <div>
              <Caption>
                H3 and admin page title · text-4xl · 24px / 1.35 · 700
              </Caption>
              <p className="text-4xl font-bold text-heading">
                {site.admin.product_name_bn}
              </p>
            </div>
            <div>
              <Caption>Hero line · text-3xl · 22px</Caption>
              <p className="text-3xl text-muted">{homePage.hero.heading}</p>
            </div>
            <div>
              <Caption>Card title · text-2xl · 19px / 700</Caption>
              <p className="text-2xl font-bold text-heading">
                {pledges.guardian.title}
              </p>
            </div>
            <div>
              <Caption>
                Lead under an H2 · text-xl · 18px · muted, at most 60 characters
                a line
              </Caption>
              <p className="max-w-[60ch] text-xl text-muted">
                {homePage.hero.text}
              </p>
            </div>
            <div>
              <Caption>
                Section label · text-lg · 17px / 600 · primary, after the lime
                bar
              </Caption>
              <SectionLabel>{homePage.steps.heading}</SectionLabel>
            </div>
            <div>
              <Caption>Body · 16px on phones, 17px above / 1.7</Caption>
              <p className="max-w-reading">{pledges.application_statement}</p>
            </div>
            <div>
              <Caption>Label · text-md · 15px / 500</Caption>
              <p className="text-md font-medium text-heading">{name.label}</p>
            </div>
            <div>
              <Caption>Small · text-sm · 14px / 1.6 · muted</Caption>
              <p className="text-sm text-muted">{name.hint}</p>
            </div>
            <div>
              <Caption>Smallest · text-xs · 13px / 1.6</Caption>
              <p className="text-xs">{site.institution.address_bn}</p>
            </div>
            <div>
              <Caption>
                Arabic line in a Bengali page · Amiri · lang=ar dir=rtl
              </Caption>
              <p
                lang="ar"
                dir="rtl"
                className={cn(
                  amiri.variable,
                  "font-arabic-heading text-3xl text-heading",
                )}
              >
                {site.calligraphy.basmala}
              </p>
            </div>
            <div>
              <Caption>Link inside a paragraph</Caption>
              <p>
                {pledges.guardian.title} —{" "}
                <a href="#type">{pledges.read_link_label}</a>
              </p>
            </div>
          </Panel>
        </Section>

        <Section
          id="buttons"
          title="Buttons"
          note="Pills. 48px in forms and the admin, 52px (lg) in the hero and the admission band, 46px (header) in the header, 48px on phones. Loading: spinner before the label, label kept, button disabled."
        >
          <Panel>
            {(["primary", "outline", "ghost", "danger"] as const).map(
              (variant) => (
                <div key={variant} className="flex flex-col gap-2">
                  <Caption>{variant} · default · disabled · loading</Caption>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button variant={variant}>{form.submit_button}</Button>
                    <Button variant={variant} disabled>
                      {form.submit_button}
                    </Button>
                    <Button variant={variant} loading>
                      {form.submit_button}
                    </Button>
                  </div>
                </div>
              ),
            )}
            <div className="flex flex-col gap-2">
              <Caption>
                header size (46px, 48px on phones) · small · icon (label for
                screen readers) · link styled as a button
              </Caption>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#buttons"
                  className={buttonVariants({ size: "header" })}
                >
                  {homePage.hero.primary_button.label}
                </a>
                <Button variant="outline" size="sm">
                  {pledges.read_link_label}
                </Button>
                <Button variant="ghost" size="icon" aria-label={ui.close}>
                  <svg
                    aria-hidden
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </Button>
              </div>
            </div>
          </Panel>
          <Band className="flex flex-col gap-4 rounded-lg p-4 md:p-6">
            <Caption className="text-inverse-muted">
              On the dark band, lg (52px): primary-on-dark (lime) ·
              outline-light · text-on-dark with an icon · loading · disabled
            </Caption>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary-on-dark" size="lg">
                {homePage.hero.primary_button.label}
              </Button>
              <Button variant="outline-light" size="lg">
                {homePage.hero.secondary_button.label}
              </Button>
              <a
                href="#buttons"
                className={buttonVariants({
                  variant: "text-on-dark",
                  size: "lg",
                })}
              >
                <PlayIcon aria-hidden />
                {pledges.read_link_label}
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary-on-dark" size="lg" loading>
                {homePage.hero.primary_button.label}
              </Button>
              <Button variant="outline-light" size="lg" disabled>
                {homePage.hero.secondary_button.label}
              </Button>
            </div>
          </Band>
        </Section>

        <Section
          id="section-header"
          title="Section header and tabs"
          note="DESIGN.md §7: the section label, the H2, the lead, 8px apart, at most 820px; tabs or filter pills on the same row at the other end, wrapping below on narrow screens."
        >
          <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
            <div className="flex max-w-header flex-col gap-2">
              <SectionLabel>{homePage.steps.heading}</SectionLabel>
              <h3 className="text-8xl">{form.title}</h3>
              <p className="max-w-[60ch] text-xl text-muted">
                {homePage.hero.text}
              </p>
            </div>
            <YearTabs label={homePage.steps.heading} tabs={sectionTitles} />
          </div>
        </Section>

        <Section
          id="fields"
          title="Form fields"
          note="Label above with the Arabic word at the end of the line (Amiri); * for required; hint below; error with an icon. Every state of the field."
        >
          <Panel className="grid grid-cols-1 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Caption>Default, with hint</Caption>
              <Field
                label={name.label}
                labelAr={name.label_ar}
                hint={name.hint}
                required
                words={words}
              >
                {(p) => (
                  <Input
                    {...p}
                    name="demo-name"
                    autoComplete="off"
                    maxLength={name.max}
                  />
                )}
              </Field>
            </div>
            <div className="flex flex-col gap-2">
              <Caption>Filled</Caption>
              <Field
                label={mobile.label}
                labelAr={mobile.label_ar}
                required
                words={words}
              >
                {(p) => (
                  <Input
                    {...p}
                    type="tel"
                    inputMode="tel"
                    defaultValue={toBn("01777754011")}
                    autoComplete="off"
                  />
                )}
              </Field>
            </div>
            <div className="flex flex-col gap-2">
              <Caption>
                Error (aria-invalid, message tied by aria-describedby)
              </Caption>
              <Field
                label={mobile.label}
                labelAr={mobile.label_ar}
                required
                error={form.error_summary}
                words={words}
              >
                {(p) => (
                  <Input
                    {...p}
                    type="tel"
                    inputMode="tel"
                    defaultValue={toBn("0177")}
                    autoComplete="off"
                  />
                )}
              </Field>
            </div>
            <div className="flex flex-col gap-2">
              <Caption>Optional</Caption>
              <Field label={birthRegNo.label} words={words}>
                {(p) => <Input {...p} inputMode="numeric" autoComplete="off" />}
              </Field>
            </div>
            <div className="flex flex-col gap-2">
              <Caption>Disabled</Caption>
              <Field
                label={name.label}
                labelAr={name.label_ar}
                required
                words={words}
              >
                {(p) => (
                  <Input
                    {...p}
                    disabled
                    defaultValue={site.institution.short_name_bn}
                  />
                )}
              </Field>
            </div>
            <div className="flex flex-col gap-2">
              <Caption>Read-only</Caption>
              <Field label={name.label} labelAr={name.label_ar} words={words}>
                {(p) => (
                  <Input
                    {...p}
                    readOnly
                    defaultValue={site.institution.short_name_bn}
                  />
                )}
              </Field>
            </div>
            <div className="flex flex-col gap-2">
              <Caption>Native select (public form)</Caption>
              <Field
                label={relation.label}
                labelAr={relation.label_ar}
                required
                words={words}
              >
                {(p) => (
                  <NativeSelect {...p} defaultValue="">
                    <option value="" disabled>
                      {ui.choose}
                    </option>
                    {relationOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </NativeSelect>
                )}
              </Field>
            </div>
            <div className="flex flex-col gap-2">
              <Caption>Native select · error</Caption>
              <Field
                label={relation.label}
                labelAr={relation.label_ar}
                required
                error={form.error_summary}
                words={words}
              >
                {(p) => (
                  <NativeSelect {...p} defaultValue="">
                    <option value="" disabled>
                      {ui.choose}
                    </option>
                    {relationOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </NativeSelect>
                )}
              </Field>
            </div>
            <div className="flex flex-col gap-2 md:col-span-2">
              <Caption>Textarea</Caption>
              <Field label={pledges.guardian.title} words={words}>
                {(p) => (
                  <Textarea {...p} defaultValue={pledges.guardian.points[1]} />
                )}
              </Field>
            </div>
            <div className="flex flex-col gap-2">
              <Caption>Radio group (fieldset + legend)</Caption>
              <ChoiceField
                legend={admissionType.label}
                legendAr={admissionType.label_ar}
                required
                words={words}
              >
                {(g) => (
                  <RadioGroup
                    defaultValue={typeOptions[0]?.value}
                    className="flex flex-wrap gap-x-8 gap-y-3"
                    {...g}
                  >
                    {typeOptions.map((o) => (
                      <label
                        key={o.value}
                        className="flex min-h-11 items-center gap-3 text-heading"
                      >
                        <RadioGroupItem value={o.value} />
                        {o.label}
                      </label>
                    ))}
                  </RadioGroup>
                )}
              </ChoiceField>
            </div>
            <div className="flex flex-col gap-2">
              <Caption>Radio group · error · disabled option</Caption>
              <ChoiceField
                legend={admissionType.label}
                legendAr={admissionType.label_ar}
                required
                error={form.error_summary}
                words={words}
              >
                {(g) => (
                  <RadioGroup className="flex flex-wrap gap-x-8 gap-y-3" {...g}>
                    {typeOptions.map((o, i) => (
                      <label
                        key={o.value}
                        className="flex min-h-11 items-center gap-3 text-heading"
                      >
                        <RadioGroupItem
                          value={o.value}
                          aria-invalid
                          disabled={i === 1}
                        />
                        {o.label}
                      </label>
                    ))}
                  </RadioGroup>
                )}
              </ChoiceField>
            </div>
            <div className="flex flex-col gap-2 md:col-span-2">
              <Caption>
                Checkbox (pledge consent) · unchecked · checked · disabled
              </Caption>
              <label className="flex items-start gap-3 py-2 text-heading">
                <Checkbox className="mt-1" />
                {pledges.guardian.consent_checkbox}
              </label>
              <label className="flex items-start gap-3 py-2 text-heading">
                <Checkbox className="mt-1" defaultChecked />
                {pledges.guardian.consent_checkbox}
              </label>
              <label className="flex items-start gap-3 py-2 text-muted">
                <Checkbox className="mt-1" disabled />
                {pledges.guardian.consent_checkbox}
              </label>
            </div>
          </Panel>
        </Section>

        <Section
          id="section"
          title="Form section card"
          note="A card per section: the title bar is --bg-muted with the lime bar before the Bengali title and the Arabic title at the other end in --color-primary (Amiri)."
        >
          <FormSection
            title={studentSection.title}
            titleAr={studentSection.title_ar}
          >
            <Field
              label={name.label}
              labelAr={name.label_ar}
              hint={name.hint}
              required
              words={words}
            >
              {(p) => <Input {...p} autoComplete="off" />}
            </Field>
            <Field
              label={dateOfBirth.label}
              labelAr={dateOfBirth.label_ar}
              required
              words={words}
            >
              {(p) => <Input {...p} type="date" />}
            </Field>
          </FormSection>
        </Section>

        <Section
          id="status"
          title="Status badges"
          note="Icon + label for every status, never color alone. Labels from content/messages.json."
        >
          <Panel className="gap-4">
            <Caption>Admin (staff)</Caption>
            <div className="flex flex-wrap gap-3">
              {STATUSES.map((s) => (
                <StatusBadge
                  key={s}
                  status={s}
                  label={messages.status_labels[s]}
                />
              ))}
            </div>
            <Caption>
              Family-facing (/status, result sheet): failed and absent are
              neutral, the rest as in the admin
            </Caption>
            <div className="flex flex-wrap gap-3">
              <StatusBadge
                status="failed"
                audience="family"
                label={messages.status_labels.failed}
              />
              <StatusBadge
                status="absent"
                audience="family"
                label={messages.status_labels.absent}
              />
            </div>
          </Panel>
        </Section>

        <Section id="feedback" title="Spinner, skeleton, separator">
          <Panel>
            <div className="flex items-center gap-3 text-primary">
              <Spinner label={ui.loading} className="size-6" />
              <span className="text-sm text-muted">
                Standalone spinner: role=status, labelled “{ui.loading}”.
              </span>
            </div>
            <Separator />
            <div className="flex flex-col gap-3" aria-hidden>
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          </Panel>
        </Section>

        <Section
          id="table"
          title="Table (admin)"
          note="Header --bg-muted 13px/600, rows 56px, hover --bg-muted, a selected row has a 3px primary line at its start. Sample departments."
        >
          <Table>
            <TableCaption>
              Sample rows (departments from content/departments.sample.json)
            </TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>{classLevel.label}</TableHead>
                <TableHead>{department.label}</TableHead>
                <TableHead>Registration</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(
                ["pending", "exam_scheduled", "passed", "admitted"] as const
              ).map((s, i) => (
                <TableRow key={s} aria-selected={i === 1 ? true : undefined}>
                  <TableCell>
                    {departments[i % departments.length].classes[0]}
                  </TableCell>
                  <TableCell>
                    {departments[i % departments.length].name}
                  </TableCell>
                  <TableCell
                    translate="no"
                    className="font-medium text-heading"
                  >{`MFQ-26-000${i + 1}`}</TableCell>
                  <TableCell>
                    {formatDate(`2026-12-${String(10 + i).padStart(2, "0")}`)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={s} label={messages.status_labels[s]} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Section>

        <Section
          id="card"
          title="Card"
          note="No shadow: a 1px --border outline and --radius-card. On a --bg-surface band the card takes --bg-page."
        >
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(330px,100%),1fr))] gap-6">
            <Card>
              <CardHeader>
                <CardTitle>{pledges.guardian.title}</CardTitle>
                <CardDescription>{form.title}</CardDescription>
              </CardHeader>
              <CardContent>
                <p>{pledges.guardian.points[1]}</p>
              </CardContent>
              <CardFooter>
                <a
                  href="#card"
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  {pledges.read_link_label}
                </a>
              </CardFooter>
            </Card>
            <div className="rounded-lg bg-surface p-6 ring-1 ring-line">
              <Card className="bg-page">
                <CardHeader>
                  <CardTitle>{homePage.steps.items[0].title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted">{homePage.steps.items[0].text}</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </Section>

        <Section
          id="interactive"
          title="Interactive components"
          note="Client components: dialog, sheet, menu, select, tabs, tooltip, switch, progress, toasts, a button that loads."
        >
          <InteractiveDemos
            words={{
              close: ui.close,
              loading: ui.loading,
              submit: form.submit_button,
              pending: form.submit_pending,
              readPledges: pledges.read_link_label,
              pledgeTitle: pledges.guardian.title,
              pledgePoint: pledges.guardian.points[1],
              errorSummary: form.error_summary,
              relationLabel: relation.label,
              choose: ui.choose,
              relations: relationOptions.map((o) => o.label),
              statusLabels: messages.status_labels,
              sectionTitles,
            }}
          />
        </Section>

        <Section
          id="motifs"
          title="Motifs (DESIGN.md §8)"
          note="The dark band; the rings and the crescent arc (hero, and at the far end of the admission band); the lime bar. Nothing else is decorative."
        >
          {/* The hero composition: text, then the logo inside the rings (after the text on phones). */}
          <Band className="overflow-hidden rounded-lg px-4 py-16 md:px-10">
            <div className="flex flex-wrap items-center justify-between gap-12">
              <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-6">
                <p className="text-9xl text-inverse">
                  {nameLines[0]}
                  <br />
                  <span className="font-normal">{nameLines[1]}</span>
                </p>
                <p className="text-3xl text-inverse-muted">
                  {homePage.hero.heading}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="#motifs"
                    className={buttonVariants({
                      variant: "primary-on-dark",
                      size: "lg",
                    })}
                  >
                    {homePage.hero.primary_button.label}
                  </a>
                  <a
                    href="#motifs"
                    className={buttonVariants({
                      variant: "outline-light",
                      size: "lg",
                    })}
                  >
                    {homePage.hero.secondary_button.label}
                  </a>
                </div>
              </div>
              <div className="relative mx-auto flex aspect-square w-full max-w-[430px] items-center justify-center">
                <Rings />
                <Logo
                  alt={site.institution.name_bn}
                  sizes="(width >= 47.5625rem) 267px, 62vw"
                  variant="hero"
                  className="w-[62%] max-w-75"
                />
              </div>
            </div>
          </Band>

          {/* The admission band: rings and the lime arc at the far end, half off the edge; on phones in
              the bottom far corner, below the content (pb-36). */}
          <Band className="overflow-hidden rounded-lg px-4 pt-16 pb-36 md:px-10 md:py-16">
            <Rings variant="band" />
            <div className="relative flex max-w-reading flex-col gap-4">
              <SectionLabel tone="dark">{homePage.steps.heading}</SectionLabel>
              <h3 className="text-8xl text-inverse">{form.title}</h3>
              <p className="text-inverse-muted">{homePage.hero.text}</p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#motifs"
                  className={buttonVariants({
                    variant: "primary-on-dark",
                    size: "lg",
                  })}
                >
                  {homePage.hero.primary_button.label}
                </a>
                <a
                  href="#motifs"
                  className={buttonVariants({
                    variant: "outline-light",
                    size: "lg",
                  })}
                >
                  {homePage.hero.secondary_button.label}
                </a>
              </div>
            </div>
          </Band>

          <Panel className="flex-row flex-wrap items-center gap-6">
            <Caption>
              The lime bar · 28×4px, before every section label, on every
              background
            </Caption>
            <LimeBar />
          </Panel>
        </Section>

        {/* Right to left (DESIGN.md §5): one set of components with logical properties. The Arabic is
            the old site's own (old-site-ar.ts). The hero rings are not mirrored, like the logo;
            the admission band's rings are. */}
        <section
          aria-labelledby="rtl"
          className="flex flex-col gap-6 border-t border-line pt-12"
        >
          <div className="flex flex-col gap-1">
            <h2 id="rtl" className="text-4xl">
              Right to left: an Arabic block
            </h2>
            <p className="max-w-reading text-sm text-muted">
              lang=ar dir=rtl. Aref Ruqaa for the name, Amiri for headings and
              figures, Noto Naskh Arabic for text (19px, 17px on phones). Words
              from docs/handoff/old-site/i18n.json until Phase 2A. The hero rings
              stay unmirrored; the admission band&apos;s rings are mirrored, so their arc
              faces the text.
            </p>
          </div>
          <div
            lang="ar"
            dir="rtl"
            className={cn(
              "arabic-block flex flex-col gap-12",
              arefRuqaa.variable,
              notoNaskhArabic.variable,
              amiri.variable,
            )}
          >
            <Band className="overflow-hidden rounded-lg px-4 py-16 md:px-10">
              <div className="flex flex-wrap items-center justify-between gap-12">
                <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-6">
                  <p className="font-arabic-name text-9xl leading-[1.4] font-bold text-inverse">
                    {oldSiteAr.name[0]}
                    <br />
                    {oldSiteAr.name[1]}
                  </p>
                  <p className="text-3xl text-inverse-muted">
                    {oldSiteAr.heroSub}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href="#rtl"
                      className={buttonVariants({
                        variant: "outline-light",
                        size: "lg",
                      })}
                    >
                      {oldSiteAr.heroBtns[0]}
                    </a>
                    <a
                      href="#rtl"
                      className={buttonVariants({
                        variant: "text-on-dark",
                        size: "lg",
                      })}
                    >
                      <PlayIcon aria-hidden />
                      {oldSiteAr.heroBtns[1]}
                    </a>
                    <a
                      href="#rtl"
                      className={buttonVariants({
                        variant: "text-on-dark",
                        size: "lg",
                      })}
                    >
                      {oldSiteAr.heroBtns[2]}
                    </a>
                  </div>
                  <div className="flex flex-wrap gap-x-14 gap-y-5 border-t border-line-on-dark pt-6">
                    {oldSiteAr.figures.map((f) => (
                      <div key={f.big} className="flex flex-col gap-0.5">
                        <span className="font-arabic-heading text-6xl leading-normal text-lime">
                          {f.big}
                        </span>
                        <span className="text-inverse-muted">{f.small}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="relative mx-auto flex aspect-square w-full max-w-[430px] items-center justify-center">
                  <Rings />
                  <Logo
                    alt={oldSiteAr.name.join(" ")}
                    sizes="(width >= 47.5625rem) 267px, 62vw"
                    variant="hero"
                    className="w-[62%] max-w-75"
                  />
                </div>
              </div>
            </Band>

            <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
              <div className="flex max-w-header flex-col gap-2">
                <SectionLabel>{oldSiteAr.boardEyebrow}</SectionLabel>
                <h3 className="text-8xl">{oldSiteAr.boardTitle}</h3>
              </div>
              <YearTabs
                label={oldSiteAr.boardEyebrow}
                tabs={oldSiteAr.yearTabs}
              />
            </div>

            <Band className="overflow-hidden rounded-lg px-4 pt-16 pb-36 md:px-10 md:py-16">
              <Rings variant="band" />
              <div className="relative flex max-w-reading flex-col gap-4">
                <SectionLabel tone="dark">{oldSiteAr.admEyebrow}</SectionLabel>
                <h3 className="text-8xl text-inverse">{oldSiteAr.admTitle}</h3>
                <p className="text-inverse-muted">{oldSiteAr.admDesc}</p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href="#rtl"
                    className={buttonVariants({
                      variant: "outline-light",
                      size: "lg",
                    })}
                  >
                    {oldSiteAr.heroBtns[2]}
                  </a>
                </div>
              </div>
            </Band>
          </div>
        </section>
      </main>
    </div>
  );
}
