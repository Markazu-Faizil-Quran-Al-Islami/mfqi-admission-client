// /dev/components — every design-system component in every state, for review (Phase 1).
// A developer tool: its captions are English; the component text is real content. It is
// a 404 when CONTENT_MODE=production and is never indexed.
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Band } from "@/components/decor/band";
import { Arch, DoubleFrame } from "@/components/decor/frame";
import { ChoiceField, Field, type FieldWords } from "@/components/forms/field";
import { FormSection } from "@/components/forms/form-section";
import { ThemeSwitch } from "@/components/layout/theme-switch";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { STATUS_LOOK, StatusBadge, type DisplayStatus } from "@/components/ui/status-badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { formatDate, toBn } from "@/lib/bn";
import { form, messages, pledges, sampleDepartments, site, ui } from "@/lib/content";

import { InteractiveDemos } from "./demos";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

const COLOR_GROUPS: { title: string; tokens: [token: string, tailwindName: string][] }[] = [
  {
    title: "Brand and surfaces",
    tokens: [
      ["--bg-page", "page"],
      ["--bg-surface", "surface"],
      ["--bg-muted", "surface-muted"],
      ["--bg-dark", "band"],
      ["--color-primary", "primary"],
      ["--color-primary-hover", "primary-hover"],
      ["--on-primary", "on-primary"],
      ["--color-accent", "accent"],
      ["--color-accent-soft", "accent-soft"],
      ["--accent-text", "accent-text"],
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

function Section({ id, title, note, children }: { id: string; title: string; note?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-6 border-t border-line pt-12">
      <div className="flex flex-col gap-1">
        <h2 id={id} className="font-sans text-xl font-semibold">
          {title}
        </h2>
        {note && <p className="max-w-reading text-sm text-muted">{note}</p>}
      </div>
      {children}
    </section>
  );
}

function Caption({ children }: { children: React.ReactNode }) {
  return <p className="text-xs font-medium text-muted">{children}</p>;
}

export default function ComponentsPage() {
  if (process.env.CONTENT_MODE === "production") notFound();

  const words: FieldWords = { required: ui.required, optional: ui.optional, errorPrefix: ui.error_prefix };
  const all = form.sections.flatMap((s) => s.fields);
  // The fields shown here all have a label in content/form.json; a missing one fails the build.
  const field = (column: string) => {
    const f = all.find((x) => x.column === column);
    if (!f?.label) throw new Error(`content/form.json: no labelled field ${column}`);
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
  const relationOptions = (relation.options ?? []).map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  const typeOptions = (admissionType.options ?? []).map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  const departments = sampleDepartments.departments;

  return (
    <div className="flex flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-sm bg-surface px-4 py-2 text-heading focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <Band as="header" className="px-4 py-6 md:px-6">
        <div className="mx-auto flex max-w-content items-center justify-between gap-4">
          <div className="flex flex-col">
            <span lang="ar" dir="rtl" className="arabic text-accent-soft">
              {site.institution.name_ar}
            </span>
            <span className="font-heading text-lg font-semibold">{site.institution.name_bn}</span>
            <span className="text-sm text-inverse-muted">Design system · /dev/components (Phase 1)</span>
          </div>
          <ThemeSwitch toDark={ui.theme.to_dark} toLight={ui.theme.to_light} tone="band" />
        </div>
      </Band>

      <main id="main" className="mx-auto flex w-full max-w-content flex-col gap-12 px-4 py-12 md:gap-16 md:px-6 md:py-16">
        <p className="max-w-reading text-sm text-muted">
          Every component of DESIGN.md in its states. Hover, active and focus-visible need a real pointer or
          keyboard: tab through this page or point at a control. Switch the mode with the button in the band.
        </p>

        <Section id="colors" title="Colors" note="Each swatch paints the token itself, so it shows the value of the current mode.">
          {COLOR_GROUPS.map((group) => (
            <div key={group.title} className="flex flex-col gap-3">
              <h3 className="font-sans text-md font-semibold">{group.title}</h3>
              <ul className="grid grid-cols-1 gap-3 md:grid-cols-3 lg:grid-cols-4">
                {group.tokens.map(([token, tailwindName]) => (
                  <li key={token} className="flex items-center gap-3 rounded-sm border border-line bg-surface p-2">
                    <span
                      aria-hidden
                      className="size-10 shrink-0 rounded-sm border border-line"
                      style={{ background: `var(${token})` }}
                    />
                    <span className="flex min-w-0 flex-col">
                      <code className="truncate font-sans text-xs text-heading">{token}</code>
                      <code className="truncate font-sans text-xs text-muted">{tailwindName}</code>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Section>

        <Section id="type" title="Typography" note="Noto Serif Bengali for headings, Noto Sans Bengali for text, Amiri for Arabic (1.25× the Bengali beside it).">
          <div className="flex flex-col gap-5 rounded-md border border-line bg-surface p-4 shadow-md md:p-6">
            <div>
              <Caption>H1 · text-4xl · clamp(28–44px) / 1.35 · serif 700</Caption>
              <p className="font-heading text-4xl font-bold text-heading">{form.title}</p>
            </div>
            <div>
              <Caption>H2 · text-3xl · clamp(22–30px) / 1.4 · serif 600</Caption>
              <p className="font-heading text-3xl font-semibold text-heading">{studentSection.title}</p>
            </div>
            <div>
              <Caption>Stat number · text-2xl · 32px / 700 · tabular</Caption>
              <p className="text-2xl text-heading tabular-nums">{toBn(1284)}</p>
            </div>
            <div>
              <Caption>Admin page title · text-xl · 24px / 1.4</Caption>
              <p className="text-xl font-semibold text-heading">{site.admin.product_name_bn}</p>
            </div>
            <div>
              <Caption>H3 · text-lg · 19px / 1.5 · serif 600</Caption>
              <p className="font-heading text-lg font-semibold text-heading">{pledges.guardian.title}</p>
            </div>
            <div>
              <Caption>Body · text-base · 16px (17px on desktop) / 1.75</Caption>
              <p className="max-w-reading text-body">{pledges.application_statement}</p>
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
              <p className="text-xs text-body">{site.institution.address_bn}</p>
            </div>
            <div>
              <Caption>Arabic · Amiri · lang=ar dir=rtl · 1.25em / 1.8</Caption>
              <p lang="ar" dir="rtl" className="arabic text-heading">
                {site.calligraphy.basmala}
              </p>
            </div>
            <div>
              <Caption>Link inside a paragraph</Caption>
              <p className="text-body">
                {pledges.guardian.title} — <a href="#type">{pledges.read_link_label}</a>
              </p>
            </div>
          </div>
        </Section>

        <Section id="buttons" title="Buttons" note="44px tall, 48px on phones. Loading: spinner before the label, label kept, button disabled.">
          <div className="flex flex-col gap-6 rounded-md border border-line bg-surface p-4 shadow-md md:p-6">
            {(["primary", "outline", "ghost", "danger"] as const).map((variant) => (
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
            ))}
            <div className="flex flex-col gap-2">
              <Caption>small · icon (44×44, label for screen readers) · link styled as a button</Caption>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="outline" size="sm">
                  {pledges.read_link_label}
                </Button>
                <Button variant="ghost" size="icon" aria-label={ui.close}>
                  <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </Button>
                <a href="#buttons" className={buttonVariants({ variant: "primary" })}>
                  {form.submit_button}
                </a>
              </div>
            </div>
          </div>
          <Band className="flex flex-col gap-2 rounded-md p-4 md:p-6">
            <Caption>
              <span className="text-inverse-muted">outline-light, on the dark band · default · disabled · loading</span>
            </Caption>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="outline-light">{pledges.read_link_label}</Button>
              <Button variant="outline-light" disabled>
                {pledges.read_link_label}
              </Button>
              <Button variant="outline-light" loading>
                {pledges.read_link_label}
              </Button>
            </div>
          </Band>
        </Section>

        <Section id="fields" title="Form fields" note="Label above with the Arabic word on the right; * for required; hint below; error with an icon. Every state of the field.">
          <div className="grid grid-cols-1 gap-6 rounded-md border border-line bg-surface p-4 shadow-md md:grid-cols-2 md:p-6">
            <div className="flex flex-col gap-2">
              <Caption>Default, with hint</Caption>
              <Field label={name.label} labelAr={name.label_ar} hint={name.hint} required words={words}>
                {(p) => <Input {...p} name="demo-name" autoComplete="off" maxLength={name.max} />}
              </Field>
            </div>
            <div className="flex flex-col gap-2">
              <Caption>Filled</Caption>
              <Field label={mobile.label} labelAr={mobile.label_ar} required words={words}>
                {(p) => <Input {...p} type="tel" inputMode="tel" defaultValue={toBn("01777754011")} autoComplete="off" />}
              </Field>
            </div>
            <div className="flex flex-col gap-2">
              <Caption>Error (aria-invalid, message tied by aria-describedby)</Caption>
              <Field label={mobile.label} labelAr={mobile.label_ar} required error={form.error_summary} words={words}>
                {(p) => <Input {...p} type="tel" inputMode="tel" defaultValue={toBn("0177")} autoComplete="off" />}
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
              <Field label={name.label} labelAr={name.label_ar} required words={words}>
                {(p) => <Input {...p} disabled defaultValue={site.institution.short_name_bn} />}
              </Field>
            </div>
            <div className="flex flex-col gap-2">
              <Caption>Read-only</Caption>
              <Field label={name.label} labelAr={name.label_ar} words={words}>
                {(p) => <Input {...p} readOnly defaultValue={site.institution.short_name_bn} />}
              </Field>
            </div>
            <div className="flex flex-col gap-2">
              <Caption>Native select (public form)</Caption>
              <Field label={relation.label} labelAr={relation.label_ar} required words={words}>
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
              <Field label={relation.label} labelAr={relation.label_ar} required error={form.error_summary} words={words}>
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
                {(p) => <Textarea {...p} defaultValue={pledges.guardian.points[1]} />}
              </Field>
            </div>
            <div className="flex flex-col gap-2">
              <Caption>Radio group (fieldset + legend)</Caption>
              <ChoiceField legend={admissionType.label} legendAr={admissionType.label_ar} required words={words}>
                {(g) => (
                  <RadioGroup defaultValue={typeOptions[0]?.value} className="flex flex-wrap gap-x-8 gap-y-3" {...g}>
                    {typeOptions.map((o) => (
                      <label key={o.value} className="flex min-h-11 items-center gap-3 text-base text-heading">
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
              <ChoiceField legend={admissionType.label} legendAr={admissionType.label_ar} required error={form.error_summary} words={words}>
                {(g) => (
                  <RadioGroup className="flex flex-wrap gap-x-8 gap-y-3" {...g}>
                    {typeOptions.map((o, i) => (
                      <label key={o.value} className="flex min-h-11 items-center gap-3 text-base text-heading">
                        <RadioGroupItem value={o.value} aria-invalid disabled={i === 1} />
                        {o.label}
                      </label>
                    ))}
                  </RadioGroup>
                )}
              </ChoiceField>
            </div>
            <div className="flex flex-col gap-2 md:col-span-2">
              <Caption>Checkbox (pledge consent) · unchecked · checked · disabled</Caption>
              <label className="flex items-start gap-3 py-2 text-base text-heading">
                <Checkbox className="mt-1" />
                {pledges.guardian.consent_checkbox}
              </label>
              <label className="flex items-start gap-3 py-2 text-base text-heading">
                <Checkbox className="mt-1" defaultChecked />
                {pledges.guardian.consent_checkbox}
              </label>
              <label className="flex items-start gap-3 py-2 text-base text-heading opacity-50">
                <Checkbox className="mt-1" disabled />
                {pledges.guardian.consent_checkbox}
              </label>
            </div>
          </div>
        </Section>

        <Section id="section" title="Form section card" note="A card per section; muted title bar with a 3px primary line and the Arabic title on the right.">
          <FormSection title={studentSection.title} titleAr={studentSection.title_ar}>
            <Field label={name.label} labelAr={name.label_ar} hint={name.hint} required words={words}>
              {(p) => <Input {...p} autoComplete="off" />}
            </Field>
            <Field label={dateOfBirth.label} labelAr={dateOfBirth.label_ar} required words={words}>
              {(p) => <Input {...p} type="date" />}
            </Field>
          </FormSection>
        </Section>

        <Section id="status" title="Status badges" note="Icon + label for every status, never color alone. Labels from content/messages.json.">
          <div className="flex flex-col gap-4 rounded-md border border-line bg-surface p-4 shadow-md md:p-6">
            <Caption>Admin (staff)</Caption>
            <div className="flex flex-wrap gap-3">
              {STATUSES.map((s) => (
                <StatusBadge key={s} status={s} label={messages.status_labels[s]} />
              ))}
            </div>
            <Caption>Family-facing (/status, result sheet): failed is neutral, the rest as in the admin</Caption>
            <div className="flex flex-wrap gap-3">
              <StatusBadge status="failed" audience="family" label={messages.status_labels.failed} />
            </div>
          </div>
        </Section>

        <Section id="feedback" title="Spinner, skeleton, separator">
          <div className="flex flex-col gap-6 rounded-md border border-line bg-surface p-4 shadow-md md:p-6">
            <div className="flex items-center gap-3 text-primary">
              <Spinner label={ui.loading} className="size-6" />
              <span className="text-sm text-muted">Standalone spinner: role=status, labelled “{ui.loading}”.</span>
            </div>
            <Separator />
            <div className="flex flex-col gap-3" aria-hidden>
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          </div>
        </Section>

        <Section id="table" title="Table" note="Header muted 13px/600, rows 56px, hover muted, selected row has a 3px primary line. Sample departments; applicant names are placeholders.">
          <Table>
            <TableCaption>Sample rows (departments from content/departments.sample.json)</TableCaption>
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
              {(["pending", "exam_scheduled", "passed", "admitted"] as const).map((s, i) => (
                <TableRow key={s} aria-selected={i === 1 ? true : undefined}>
                  <TableCell>{departments[i % departments.length].classes[0]}</TableCell>
                  <TableCell>{departments[i % departments.length].name}</TableCell>
                  <TableCell translate="no" className="font-medium text-heading">{`MFQ-26-000${i + 1}`}</TableCell>
                  <TableCell>{formatDate(`2026-12-${String(10 + i).padStart(2, "0")}`)}</TableCell>
                  <TableCell>
                    <StatusBadge status={s} label={messages.status_labels[s]} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Section>

        <Section id="card" title="Card">
          <Card className="max-w-reading">
            <CardHeader>
              <CardTitle>{pledges.guardian.title}</CardTitle>
              <CardDescription>{form.title}</CardDescription>
            </CardHeader>
            <CardContent>
              <p>{pledges.guardian.points[1]}</p>
            </CardContent>
            <CardFooter>
              <a href="#card" className={buttonVariants({ variant: "outline", size: "sm" })}>
                {pledges.read_link_label}
              </a>
            </CardFooter>
          </Card>
        </Section>

        <Section id="interactive" title="Interactive components" note="Client components: dialog, sheet, menu, select, tabs, tooltip, switch, progress, toasts, a button that loads.">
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
              sectionTitles: form.sections.slice(0, 3).map((s) => s.title),
            }}
          />
        </Section>

        <Section id="decor" title="Islamic motifs (DESIGN.md §8)" note="The dark band with the star pattern; the gold double-line frame; the mihrab arch. Nothing else is decorative.">
          <Band className="rounded-md px-4 py-12 md:px-12">
            <DoubleFrame className="mx-auto max-w-reading" innerClassName="flex flex-col items-center gap-2 px-4 py-8 text-center">
              <p className="text-xl">
                <span lang="ar" dir="rtl" className="arabic text-accent-soft">
                  {site.calligraphy.basmala}
                </span>
              </p>
              <p className="text-lg">
                <span lang="ar" dir="rtl" className="arabic text-accent-soft">
                  {site.institution.name_ar}
                </span>
              </p>
              <p className="font-heading text-3xl font-bold text-inverse">{site.institution.name_bn}</p>
              <p className="text-sm text-inverse-muted">{site.institution.address_bn}</p>
            </DoubleFrame>
          </Band>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Caption>Arch on a light surface (admin sign-in card)</Caption>
              <Arch framed className="mx-auto w-full max-w-sm">
                <div className="flex flex-col items-center gap-4 text-center">
                  <p className="font-heading text-lg font-semibold text-heading">{site.admin.product_name_bn}</p>
                  <Button className="w-full">{form.submit_button}</Button>
                </div>
              </Arch>
            </div>
            <div className="flex flex-col gap-2">
              <Caption>Arch on the dark band (success panel or hero frame)</Caption>
              <Band className="rounded-md p-6">
                <Arch framed tone="band" className="mx-auto w-full max-w-sm">
                  <div className="flex flex-col items-center gap-2 text-center">
                    <p lang="ar" dir="rtl" className="arabic text-accent-soft">
                      {site.calligraphy.form_title_ar}
                    </p>
                    <p className="font-heading text-lg font-semibold">{form.title}</p>
                  </div>
                </Arch>
              </Band>
            </div>
          </div>
        </Section>
      </main>
    </div>
  );
}
