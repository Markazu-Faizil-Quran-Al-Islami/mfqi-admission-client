// Zod schemas for every file in content/ and content/pages/ (docs/03-CONTENT.md).
// Unknown keys are errors (a typo like "requird" must fail the build); "_note" and "_source"
// are the files' own comments and are allowed everywhere.
//
// No "server-only" here: scripts/check-content.ts and the unit tests import this file.
// The app reads content through ./index.ts, which is server-only.
import { z } from "zod";

import type { Database } from "../supabase/database.types";

type Enums = Database["public"]["Enums"];
type ApplicationRow = Database["public"]["Tables"]["applications"]["Row"];

// ---------------------------------------------------------------------------
// Lists kept in step with the database. The type checks below fail `npm run typecheck`
// when a migration adds or removes a value and the list here is not updated.
// ---------------------------------------------------------------------------
type Exhaustive<All extends string, Listed extends readonly string[]> =
  Exclude<All, Listed[number]> extends never ? Listed : { missing: Exclude<All, Listed[number]> };

function exhaustive<All extends string>() {
  return <const L extends readonly All[]>(list: L & Exhaustive<All, L>) => list;
}

export const APPLICATION_STATUSES = exhaustive<Enums["application_status"]>()([
  "pending",
  "exam_scheduled",
  "absent",
  "passed",
  "failed",
  "admitted",
  "cancelled",
]);

export const EMAIL_KINDS = exhaustive<Enums["email_kind"]>()([
  "registration",
  "exam_schedule",
  "absent_cancelled",
  "result_passed",
  "result_failed",
  "admission_confirmed",
  "cancelled",
]);

export const STAFF_ROLES = exhaustive<Enums["staff_role"]>()(["super_admin", "admin", "examiner"]);

export const APPLICATION_COLUMNS = exhaustive<keyof ApplicationRow & string>()([
  "id", "reg_no", "access_token", "session_label", "admission_type", "residency",
  "student_name", "date_of_birth", "birth_reg_no", "father_name", "father_occupation",
  "mother_name", "mother_occupation", "guardian_name", "guardian_relation", "guardian_mobile",
  "whatsapp", "email", "perm_address", "perm_post_office", "perm_upazila", "perm_district",
  "perm_division", "pres_address", "pres_post_office", "pres_upazila", "pres_district",
  "pres_division", "prev_institution", "prev_institution_address", "last_class_studied",
  "last_exam_result", "department_id", "class_level_id", "photo_path", "student_pledge",
  "guardian_pledge", "pledge_accepted_at", "status", "exam_at", "exam_venue", "exam_notified_at",
  "marks_obtained", "total_marks", "examiner_remark", "examined_by", "examined_at",
  "assigned_class_id", "result_published_at", "admission_deadline", "admitted_at",
  "admission_no", "receipt_no", "cancel_reason", "staff_note", "created_at", "updated_at",
]);

/**
 * The columns the public form fills: exactly what `submit_application()` inserts, minus the
 * two it sets itself (`reg_no`, `session_label`). tests/unit/content.test.ts compares this
 * list with form.json and with the function in supabase/migrations/.
 */
export const FORM_COLUMNS = [
  "admission_type", "residency", "student_name", "date_of_birth", "birth_reg_no",
  "father_name", "father_occupation", "mother_name", "mother_occupation",
  "guardian_name", "guardian_relation", "guardian_mobile", "whatsapp", "email",
  "perm_address", "perm_post_office", "perm_upazila", "perm_district", "perm_division",
  "pres_address", "pres_post_office", "pres_upazila", "pres_district", "pres_division",
  "prev_institution", "prev_institution_address", "last_class_studied", "last_exam_result",
  "department_id", "class_level_id", "photo_path", "student_pledge", "guardian_pledge",
] as const satisfies readonly (keyof ApplicationRow)[];

// ---------------------------------------------------------------------------
// Building blocks
// ---------------------------------------------------------------------------
const text = z.string().trim().min(1);
const comment = { _note: z.string().optional(), _source: z.string().optional() };
const mobile = z.string().regex(/^01[3-9][0-9]{8}$/, "mobile numbers are stored as 01XXXXXXXXX");
const sitePath = z.string().regex(/^\/[a-z0-9\-/#]*$/, "a path inside the site, like /apply");
const link = z.strictObject({ label: text, href: sitePath });
const reviewed = z.boolean();

// ---------------------------------------------------------------------------
// content/site.json
// ---------------------------------------------------------------------------
export const siteSchema = z.strictObject({
  ...comment,
  institution: z.strictObject({
    name_bn: text,
    short_name_bn: text,
    name_ar: text,
    name_en: text,
    address_bn: text,
    phones: z.array(mobile).min(1),
    email: text,
    whatsapp_sender: text,
    existing_website: z.url(),
  }),
  brand: z.strictObject({ logo: text, logo_white: text }),
  registration_number: z.strictObject({
    prefix: z.literal("MFQ"),
    format: z.literal("MFQ-YY-NNNN"),
    example: z.string().regex(/^MFQ-\d{2}-\d{4}$/),
  }),
  admin: z.strictObject({
    product_name_bn: text,
    time_zone: z.literal("Asia/Dhaka"),
    week_starts_on: z.literal("saturday"),
  }),
  datetime: z.strictObject({
    ...comment,
    day_periods: z
      .array(z.strictObject({ from_hour: z.int().min(0).max(23), label: text }))
      .min(1)
      .refine((p) => p[0]?.from_hour === 0, "the first day period must start at hour 0")
      .refine(
        (p) => p.every((x, i) => i === 0 || x.from_hour > p[i - 1].from_hour),
        "day periods must be in rising order of from_hour",
      ),
  }),
  calligraphy: z.strictObject({
    ...comment,
    basmala: text,
    form_title_ar: text,
    student_details_ar: text,
    hero_ayah: text,
  }),
});

// ---------------------------------------------------------------------------
// content/form.json
// ---------------------------------------------------------------------------
const formField = z
  .strictObject({
    column: z.enum(FORM_COLUMNS),
    label: text.optional(),
    label_from: text.optional(),
    label_ar: text.optional(),
    type: z.enum(["radio", "select", "text", "date", "photo", "tel", "email", "checkbox"]),
    required: z.boolean(),
    origin: z.enum(["paper", "brief", "added"]),
    max: z.int().positive().optional(),
    hint: text.optional(),
    rule: text.optional(),
    options: z
      .union([z.array(z.strictObject({ value: text, label: text })).min(2), z.array(text).min(2)])
      .optional(),
    options_from: text.optional(),
    link: sitePath.optional(),
  })
  .refine((f) => Boolean(f.label) !== Boolean(f.label_from), {
    message: "a field has either label or label_from, not both",
  })
  .refine((f) => !["radio", "select"].includes(f.type) || f.options || f.options_from, {
    message: "a radio or select field needs options or options_from",
  });

export const formSchema = z
  .strictObject({
    ...comment,
    title: text,
    title_ar: text,
    intro_from: text,
    sections: z
      .array(
        z.strictObject({
          id: z.string().regex(/^[a-z_]+$/),
          title: text,
          title_ar: text.optional(),
          same_as_permanent_checkbox: text.optional(),
          fields: z.array(formField).min(1),
        }),
      )
      .min(1),
    office_use_only: z.strictObject({
      ...comment,
      fields: z.array(z.strictObject({ column: z.enum(APPLICATION_COLUMNS), label: text })),
      not_in_version_1: z.array(text),
    }),
    submit_button: text,
    submit_pending: text,
    error_summary: text,
    closed: z.strictObject({ title: text, message_from: text, phones_from: text }),
    success: z.strictObject({
      title: text,
      body: text,
      download_button: text,
      status_link: text,
    }),
  })
  .refine(
    (f) => {
      const columns = f.sections.flatMap((s) => s.fields.map((x) => x.column));
      return new Set(columns).size === columns.length;
    },
    { message: "a column appears in more than one form field" },
  );

// ---------------------------------------------------------------------------
// content/pledges.json — the madrasa's own words. The point counts are fixed so that a
// point can never be merged, dropped or added by accident.
// ---------------------------------------------------------------------------
export const pledgesSchema = z.strictObject({
  ...comment,
  reviewed,
  application_statement: text,
  guardian: z.strictObject({
    title: text,
    points: z.array(text).length(5),
    consent_checkbox: text,
  }),
  student: z.strictObject({
    title: text,
    points: z.array(text).length(7),
    consent_checkbox: text,
  }),
  read_link_label: text,
});

// ---------------------------------------------------------------------------
// content/locations.json — 8 divisions, 64 districts.
// ---------------------------------------------------------------------------
export const locationsSchema = z.strictObject({
  ...comment,
  divisions: z
    .array(z.strictObject({ name: text, districts: z.array(text).min(1) }))
    .length(8)
    .refine((d) => d.reduce((n, x) => n + x.districts.length, 0) === 64, {
      message: "Bangladesh has 64 districts",
    })
    .refine((d) => new Set(d.flatMap((x) => x.districts)).size === 64, {
      message: "a district is listed twice",
    }),
});

// ---------------------------------------------------------------------------
// content/messages.json
// ---------------------------------------------------------------------------
const email = z.strictObject({
  subject: text,
  heading: text,
  body: text,
  rows: z.array(text).min(1).optional(),
  notice: text.optional(),
  optional_note: text.optional(),
  after: text.optional(),
  button: text.optional(),
  attachment: z.enum(["application_pdf", "result_pdf"]).optional(),
});

const whatsappTemplate = z.strictObject({
  label: text,
  default_for: z.array(z.enum(APPLICATION_STATUSES)).min(1),
  text,
});

const WHATSAPP_TEMPLATES = ["received", "exam", "absent", "passed", "failed", "admitted"] as const;

export const messagesSchema = z.strictObject({
  ...comment,
  reviewed,
  greeting: text,
  signature: text,
  email_footer: text,
  emails: z.strictObject(
    Object.fromEntries(EMAIL_KINDS.map((k) => [k, email])) as Record<
      (typeof EMAIL_KINDS)[number],
      typeof email
    >,
  ),
  whatsapp: z.strictObject({
    ...comment,
    header: text,
    templates: z
      .strictObject(
        Object.fromEntries(WHATSAPP_TEMPLATES.map((k) => [k, whatsappTemplate])) as Record<
          (typeof WHATSAPP_TEMPLATES)[number],
          typeof whatsappTemplate
        >,
      )
      .refine(
        (t) => {
          const defaults = Object.values(t).flatMap((x) => x.default_for);
          return (
            defaults.length === APPLICATION_STATUSES.length &&
            APPLICATION_STATUSES.every((s) => defaults.includes(s))
          );
        },
        { message: "every status needs exactly one default WhatsApp template" },
      ),
  }),
  status_labels: z.strictObject({
    ...(Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, text])) as Record<
      (typeof APPLICATION_STATUSES)[number],
      typeof text
    >),
    // Shown on /status while a saved result is not yet published (application_status_lookup).
    exam_done: text,
  }),
  role_labels: z.strictObject(
    Object.fromEntries(STAFF_ROLES.map((r) => [r, text])) as Record<
      (typeof STAFF_ROLES)[number],
      typeof text
    >,
  ),
});

// ---------------------------------------------------------------------------
// content/departments.sample.json — local work and tests only.
// ---------------------------------------------------------------------------
export const sampleDepartmentsSchema = z.strictObject({
  ...comment,
  confirmed: z.boolean(),
  departments: z
    .array(
      z.strictObject({
        name: text,
        confirmed: z.boolean(),
        classes: z.array(text).min(1),
        classes_confirmed: z.array(text).optional(),
      }),
    )
    .min(1),
});

// ---------------------------------------------------------------------------
// content/pages/home.json
// ---------------------------------------------------------------------------
export const homePageSchema = z.strictObject({
  ...comment,
  reviewed,
  meta: z.strictObject({ title: text, description: text }),
  hero: z.strictObject({
    arabic_from: text,
    heading: text,
    text,
    session_line: text,
    primary_button: link,
    secondary_button: link,
    closed_badge: text,
    open_badge: text,
  }),
  steps: z.strictObject({
    heading: text,
    items: z.array(z.strictObject({ title: text, text })).length(5),
  }),
  bring: z.strictObject({ heading: text, items: z.array(text).min(1) }),
  contact: z.strictObject({ heading: text, address_from: text, phones_from: text }),
  footer: z.strictObject({ links: z.array(link).min(1) }),
});

// ---------------------------------------------------------------------------
// content/pages/legal.json
// ---------------------------------------------------------------------------
const legalSection = z.strictObject({ heading: text, text, link: link.optional() });

export const legalPagesSchema = z.strictObject({
  ...comment,
  pledges_page: z.strictObject({
    reviewed,
    title: text,
    intro: text,
    content_from: text,
  }),
  terms_page: z.strictObject({ reviewed, title: text, sections: z.array(legalSection).min(1) }),
  privacy_page: z.strictObject({ reviewed, title: text, sections: z.array(legalSection).min(1) }),
});

// ---------------------------------------------------------------------------
// Every content file and its schema. scripts/check-content.ts refuses a JSON file in
// content/ that is not listed here.
// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// content/ui.json — words shared by the interface components (spinner, field, dialogs,
// theme switch). Components take them as props; a Server Component reads them here.
// ---------------------------------------------------------------------------
export const uiSchema = z.strictObject({
  ...comment,
  reviewed,
  loading: text,
  required: text,
  optional: text,
  /** The empty first option of a select: it asks for a choice instead of repeating the label. */
  choose: text,
  close: text,
  error_prefix: text,
  theme: z.strictObject({ ...comment, to_dark: text, to_light: text }),
});

export const CONTENT_SCHEMAS = {
  "site.json": siteSchema,
  "form.json": formSchema,
  "pledges.json": pledgesSchema,
  "locations.json": locationsSchema,
  "messages.json": messagesSchema,
  "departments.sample.json": sampleDepartmentsSchema,
  "pages/home.json": homePageSchema,
  "pages/legal.json": legalPagesSchema,
  "ui.json": uiSchema,
} as const;

export type ContentFile = keyof typeof CONTENT_SCHEMAS;

export type SiteContent = z.infer<typeof siteSchema>;
export type UiContent = z.infer<typeof uiSchema>;
export type FormContent = z.infer<typeof formSchema>;
export type FormField = FormContent["sections"][number]["fields"][number];
export type PledgesContent = z.infer<typeof pledgesSchema>;
export type LocationsContent = z.infer<typeof locationsSchema>;
export type MessagesContent = z.infer<typeof messagesSchema>;
export type SampleDepartmentsContent = z.infer<typeof sampleDepartmentsSchema>;
export type HomePageContent = z.infer<typeof homePageSchema>;
export type LegalPagesContent = z.infer<typeof legalPagesSchema>;

/** Validates one file's data; the error names the file and every wrong key. */
export function parseContent<F extends ContentFile>(
  file: F,
  data: unknown,
): z.infer<(typeof CONTENT_SCHEMAS)[F]> {
  const result = CONTENT_SCHEMAS[file].safeParse(data);
  if (!result.success) {
    throw new Error(`content/${file} does not match its schema:\n${z.prettifyError(result.error)}`);
  }
  return result.data as z.infer<(typeof CONTENT_SCHEMAS)[F]>;
}
