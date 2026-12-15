// Zod schemas for every file in content/, content/pages/ and content/home/ (docs/03-CONTENT.md).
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
    phones_by_department: z.strictObject({
      ...comment,
      hifz: z.array(mobile).min(1),
      kitab: z.array(mobile).min(1),
    }),
  }),
  brand: z.strictObject({ logo: text, logo_white: text }),
  founder: z.strictObject({ ...comment, phone: mobile, email: z.email() }),
  social: z.strictObject({
    ...comment,
    madrasa_facebook: z.url(),
    media_facebook: z.url(),
    media_youtube: z.url(),
    founder_facebook_page: z.url(),
    founder_facebook_profile: z.url(),
    founder_youtube: z.url(),
  }),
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
    /** Required only in this case (the class: when the chosen department has active classes) */
    required_when: z.literal("department_has_classes").optional(),
    origin: z.enum(["paper", "brief", "added"]),
    max: z.int().positive().optional(),
    /** A sample value shown in the empty field, never its label (owner, 2026-12-13) */
    placeholder: text.optional(),
    hint: text.optional(),
    rule: text.optional(),
    options: z
      .union([z.array(z.strictObject({ value: text, label: text })).min(2), z.array(text).min(2)])
      .optional(),
    options_from: text.optional(),
    link: sitePath.optional(),
    /** The mobile typed a second time: checked, never stored (docs/handoff/registration-form-2027.md) */
    confirm: z
      .strictObject({ label: text, placeholder: text, origin: z.literal("registration"), stored: z.literal(false), rule: text })
      .optional(),
    /** The WhatsApp field's checkbox that copies the mobile number */
    same_as_mobile_checkbox: text.optional(),
  })
  .refine((f) => Boolean(f.label) !== Boolean(f.label_from), {
    message: "a field has either label or label_from, not both",
  })
  .refine((f) => !["radio", "select"].includes(f.type) || f.options || f.options_from, {
    message: "a radio or select field needs options or options_from",
  })
  .refine((f) => !["text", "tel", "email"].includes(f.type) || f.placeholder, {
    message: "a text, tel or email field needs its placeholder (owner, 2026-12-13)",
  });

export const formSchema = z
  .strictObject({
    ...comment,
    _title_note: z.string().optional(),
    _placeholder_note: z.string().optional(),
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
    messages: z.strictObject({
      ...comment,
      required: text,
      date_invalid: text,
      age_range: text,
      birth_reg_no: text,
      too_long: text.refine((s) => s.includes("{max}"), "too_long needs {max}"),
      email: text,
      photo_type: text,
      photo_unreadable: text,
      pledge: text,
      turnstile: text,
      server: z.strictObject({
        invalid_class: text,
        duplicate: text.refine((s) => s.includes("{phones}"), "duplicate needs {phones}"),
        rate_limit: text,
        failed: text,
      }),
      mobile: z.strictObject({
        ...comment,
        empty: text,
        prefix: text,
        remaining: text.refine((s) => s.includes("{count}"), "remaining needs {count}"),
        operator: text,
        mismatch: text,
      }),
    }),
    ui: z.strictObject({
      ...comment,
      progress_label: text,
      date_parts: z.strictObject({ day: text, month: text, year: text }),
      age: text.refine((s) => s.includes("{years}"), "age needs {years}"),
      photo: z.strictObject({ choose: text, replace: text, remove: text, hint: text }),
      noscript: text,
    }),
    submit_button: text,
    submit_pending: text,
    error_summary: text,
    /** message: the fallback of settings.closed_message when the database is not reachable */
    closed: z.strictObject({ ...comment, title: text, message: text, message_from: text, phones_from: text }),
    success: z.strictObject({
      ...comment,
      title: text,
      reg_no_label: text,
      copy: text,
      copied: text,
      body: z.strictObject({ save: text, copy_sent: text, exam_date: text }),
      not_found: text,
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
// content/departments.sample.json — the real list (owner, 2026-12-13) for local work, tests and the no-database fallback.
// ---------------------------------------------------------------------------
export const sampleDepartmentsSchema = z.strictObject({
  ...comment,
  confirmed: z.boolean(),
  departments: z
    .array(
      z.strictObject({
        name: text,
        confirmed: z.boolean(),
        /** Empty for a department without classes (only কিতাব বিভাগ has them) */
        classes: z.array(text),
        classes_confirmed: z.array(text).optional(),
      }),
    )
    .min(1),
});

// ---------------------------------------------------------------------------
// content/home/{bn,en,ar}.json — the home page's words in three languages, one shape
// (docs/11-HOMEPAGE.md §7). Copied from the old site; the lengths are the counts of §3.
// content/home/data.json — what does not change with the language.
// ---------------------------------------------------------------------------
/** A run of a sentence that held HTML on the old site (§1): plain, strong, em, or a link. */
const run = z.strictObject({
  text: z.string().min(1),
  style: z.enum(["strong", "em"]).optional(),
  /** A link whose address is in content/site.json → founder */
  link: z.enum(["founder_phone", "founder_email"]).optional(),
});
const runs = z.array(run).min(1);
const figure = z.strictObject({ figure: text, line: text });
const titled = z.strictObject({ title: text, text });

/** The countries of the achievement cards (winners.json → flags); the first ten are
 * international, in the old order of the country filter. */
export const HOME_COUNTRIES = [
  "saudi",
  "dubai",
  "iran",
  "turkey",
  "kuwait",
  "malaysia",
  "uk",
  "algeria",
  "libya",
  "egypt",
  "bangladesh",
] as const;
const country = z.enum(HOME_COUNTRIES);
const intlCountry = z.enum(HOME_COUNTRIES.slice(0, 10) as [string, ...string[]]);
/** A record with exactly the given keys, each a text */
const textsBy = <K extends string>(keys: readonly K[]) =>
  z.strictObject(Object.fromEntries(keys.map((k) => [k, text])) as Record<K, typeof text>);
/** A label, a title (H2) and the sub-line under it */
const head = { label: text, title: text, text };
/** A phone number as the old page shows it, in the page's digits */
const shownPhone = text;

export const homeLanguageSchema = z.strictObject({
  ...comment,
  reviewed,
  meta: z.strictObject({ title: text, description: text }),
  topbar: z.strictObject({ phones: z.array(text).length(2), address: text }),
  brand: z.strictObject({ main: text, sub: text }),
  nav: z.array(text).length(8),
  hero: z.strictObject({
    /** The H1: the name in two lines */
    title: z.strictObject({ first: text, second: text }),
    text,
    /** To #achievements, #media, #admission (data.json → hero.buttons) */
    buttons: z.array(text).length(3),
    figures: z.array(figure).length(2),
  }),
  world: z.strictObject({
    title: text,
    text,
    countries: z.array(z.strictObject({ name: text, rank: text })).length(7),
  }),
  board: z.strictObject({
    label: text,
    title: text,
    years: z
      .array(
        z.strictObject({
          tab: text,
          figures: z.array(figure).length(3),
          rows: z.array(z.strictObject({ head: text, detail: text })).min(1),
        }),
      )
      .length(3)
      .refine(
        (y) => y.map((x) => x.rows.length).join() === "7,2,2",
        "the three years have 7, 2 and 2 rows (docs/11-HOMEPAGE.md §3)",
      ),
  }),
  news: z.strictObject({ label: text, items: z.array(text).length(5) }),
  about: z.strictObject({
    label: text,
    title: text,
    lead: runs,
    text,
    features: z.array(titled).length(4),
    mission: z.array(titled).length(2),
    leaders: z.strictObject({
      title: text,
      people: z.array(z.strictObject({ name: text, role: text })).length(3),
    }),
  }),
  philosophy: z.strictObject({
    label: text,
    title: text,
    text,
    principles: z.array(z.strictObject({ number: text, title: text, text })).length(5),
  }),
  founder: z.strictObject({
    label: text,
    name: text,
    /** The first three role lines; the fourth is `contact` */
    roles: z.array(text).length(3),
    contact: runs,
    book: z.strictObject({ tag: text, title: text, publisher: text }),
    bio: text,
    quote: text,
    buttons: z.array(text).length(3),
    sermons: z.strictObject({
      label: text,
      title: text,
      videos: z.array(z.strictObject({ chip: text, title: text })).length(4),
      all: text,
    }),
  }),
  // Phase 2B: sections 9–17 of §3 ------------------------------------------------------------
  achievements: z.strictObject({
    ...head,
    /** By rank, by country */
    modes: z.array(text).length(2),
    /** All, 1st, 3rd, special */
    rank_pills: z.array(text).length(4),
    country_all: text,
    /** The short names (filter pills, card chips), Bangladesh included */
    countries: textsBy(HOME_COUNTRIES),
    /** The group titles of the country view */
    countries_long: textsBy(HOME_COUNTRIES.slice(0, 10)),
    rank_titles: textsBy(["1", "3", "0"] as const),
    /** "টি অর্জন": joined to the count without a space in Bengali, with one in English and Arabic */
    count_unit: text,
    watch_video: text,
    view_poster: text,
    playlist: text,
  }),
  national: z.strictObject({
    ...head,
    pills: z.array(text).length(4),
    rank_titles: textsBy(["1", "2", "3"] as const),
    highlight: z.strictObject({ title: text, line: text }),
  }),
  /** The 21 cards of winners.json in its order: 13 international, then 8 national */
  winners: z
    .array(
      z.strictObject({
        name: text,
        rank_text: text,
        competition: text,
        note: text,
        /** The card that has no picture (Egypt) shows this under the flag and the logo */
        crest_label: text.optional(),
      }),
    )
    .length(21),
  press: z.strictObject({
    ...head,
    names: z.array(text).length(9),
    videos: z.array(z.strictObject({ source: text, title: text, text })).length(2),
    receptions: z.strictObject({ title: text, points: z.array(runs).length(4) }),
  }),
  departments: z.strictObject({
    ...head,
    items: z
      .array(z.strictObject({ number: text, title: text, text, phones: z.array(shownPhone).min(1) }))
      .length(4),
  }),
  media: z.strictObject({
    ...head,
    playlists: z.strictObject({ label: text, names: z.array(text).length(13) }),
    /** All, recitations, international, events */
    tabs: z.array(text).length(4),
    /** The view-count chip is Bengali on all three pages, as on the old site (owner, 2026-12-12) */
    videos: z.array(z.strictObject({ title: text, views: text })).length(24),
    social: z.array(z.strictObject({ title: text, line: text })).length(3),
  }),
  gallery: z.strictObject({
    ...head,
    items: z.array(z.strictObject({ title: text, line: text })).length(10),
  }),
  admission: z.strictObject({
    ...head,
    documents: z.strictObject({ title: text, items: z.array(text).length(3) }),
    directions: z.strictObject({ title: text, text: runs }),
    phones: z.strictObject({
      title: text,
      rows: z.array(z.strictObject({ label: text, numbers: z.array(shownPhone).min(1) })).length(2),
    }),
    whatsapp: text,
    syllabus: z.strictObject({
      title: text,
      show: text,
      hide: text,
      classes: z.array(z.strictObject({ name: text, subjects: text })).length(12),
    }),
  }),
  support: z.strictObject({
    label: text,
    title: text,
    text: runs,
    note: text,
    phone: shownPhone,
    whatsapp: text,
  }),
  faq: z.strictObject({
    label: text,
    title: text,
    items: z.array(z.strictObject({ question: text, answer: text })).length(6),
  }),
  contact: z.strictObject({
    label: text,
    title: text,
    /** Address, phone, email */
    labels: z.array(text).length(3),
    address: text,
    phones: z.array(shownPhone).length(3),
    /** Name, mobile, message: the old placeholders, shown as labels (owner, 2026-12-12) */
    form: z.strictObject({
      fields: z.array(text).length(3),
      /** New words (docs/11-HOMEPAGE.md §6; owner, 2026-12-12): name, mobile, message */
      placeholders: z.array(text).length(3),
      submit: text,
      sent: text,
    }),
    /** The map's title: Bengali on all three pages, as on the old site */
    map_title: text,
  }),
  footer: z.strictObject({
    description: z.array(text).length(2),
    quick: z.strictObject({ title: text, links: z.array(text).length(5) }),
    /** Address, email, the Hifz numbers, the Kitab number: the old site's three lines with the
     * third split at its " · " (owner, 2026-12-12) */
    contact: z.strictObject({ title: text, lines: z.array(text).length(4) }),
    social: z.array(text).length(4),
    copyright: text,
  }),
  /** docs/11-HOMEPAGE.md §6: the only words that are not on the old site */
  ui: z.strictObject({
    apply: text,
    menu: text,
    close: text,
    previous_photo: text,
    next_photo: text,
    to_dark: text,
    to_light: text,
    language: text,
    pause: text,
    play: text,
    skip: text,
    to_top: text,
    system_links: z.array(text).length(5),
  }),
});

/** A page of the site (src/lib/site-pages.ts), shown in the visitor's language; an anchor may follow. */
const anchor = z
  .string()
  .regex(
    /^(home|about|departments|achievements|media|gallery|admission|contact)(#[a-z-]+)?$/,
    "a page of the site, like about or admission#syllabus",
  );
const picture = z.strictObject({
  src: z.string().regex(/^\/images\/home\/[\w./-]+\.(jpg|png|svg)$/),
  width: z.int().positive(),
  height: z.int().positive(),
});
const socialKey = z.enum([
  "madrasa_facebook",
  "media_facebook",
  "media_youtube",
  "founder_facebook_page",
  "founder_facebook_profile",
  "founder_youtube",
]);
/** Lucide line icons used where the old site had a symbol (docs/11-HOMEPAGE.md §4) */
export const HOME_ICONS = [
  "shield",
  "graduation-cap",
  "users",
  "award",
  "target",
  "star",
  "building",
  "mic",
  "landmark",
  "trophy",
] as const;
const icon = z.enum(HOME_ICONS);
const youtubeId = z.string().regex(/^[\w-]{11}$/);

export const homeDataSchema = z.strictObject({
  ...comment,
  _links: z.string().optional(),
  reviewed,
  languages: z.strictObject({
    ...comment,
    items: z
      .array(
        z.strictObject({
          lang: z.enum(["bn", "en", "ar"]),
          label: text,
          /** The header button's short name: বাং, EN, ع (owner, 2026-12-12) */
          short: text,
          href: z.enum(["/", "/en", "/ar"]),
        }),
      )
      .length(3),
  }),
  topbar: z.strictObject({ ...comment, social: z.array(socialKey).length(2) }),
  nav: z.array(anchor).length(8),
  hero: z.strictObject({
    buttons: z.array(anchor).length(3),
    /** The icons of the two cards on the logo: trophy, graduation cap (owner, 2026-12-12) */
    figure_icons: z.array(icon).length(2),
  }),
  world: z.strictObject({
    href: anchor,
    flags: z.array(z.string().regex(/^[a-z]{2}$/)).length(7),
    _first: z.string().optional(),
    first: z.array(z.boolean()).length(7),
  }),
  board: z.strictObject({ years: z.array(z.string().regex(/^\d{4}$/)).length(3) }),
  about: z.strictObject({
    banner: picture.extend({ alt_bn: text }),
    feature_icons: z.array(icon).length(4),
    mission_icons: z.array(icon).length(2),
    leaders_icon: icon,
  }),
  founder: z.strictObject({
    photo: picture,
    role_icons: z.array(icon).length(3),
    book_cover: picture,
    shops: z.array(z.strictObject({ name: text, href: z.url() })).length(2),
    buttons: z.array(socialKey).length(3),
    sermons: z.strictObject({ all: z.url(), videos: z.array(youtubeId).length(4) }),
  }),
  // Phase 2B ------------------------------------------------------------------------------
  achievements: z.strictObject({
    ...comment,
    countries: z.array(intlCountry).length(10),
    ranks: z.tuple([z.literal(1), z.literal(3), z.literal(0)]),
    national_ranks: z.tuple([z.literal(1), z.literal(2), z.literal(3)]),
    flags: z.strictObject(
      Object.fromEntries(HOME_COUNTRIES.map((k) => [k, z.string().regex(/^[a-z]{2}$/)])) as Record<
        (typeof HOME_COUNTRIES)[number],
        z.ZodString
      >,
    ),
    playlist: z.url(),
  }),
  winners: z
    .array(
      z
        .strictObject({
          country,
          rank: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
          youtube: youtubeId.optional(),
          /** Where a card without a video leads (the poster on Facebook) */
          link: z.url().optional(),
          picture: picture.optional(),
          /** A poster: shown whole (object-fit: contain) on --bg-muted */
          contain: z.literal(true).optional(),
          /** No picture: the flag and the logo */
          crest: z.literal(true).optional(),
        })
        .refine((w) => Boolean(w.youtube) !== Boolean(w.link), "a video or a link")
        .refine((w) => Boolean(w.picture) !== Boolean(w.crest), "a picture or the crest"),
    )
    .length(21)
    .refine(
      (list) => list.filter((w) => w.country !== "bangladesh").length === 13,
      "13 international and 8 national cards (docs/11-HOMEPAGE.md §3)",
    ),
  press: z.strictObject({ videos: z.array(youtubeId).length(2) }),
  departments: z.strictObject({ ...comment, phones: z.array(z.array(mobile).min(1)).length(4) }),
  media: z.strictObject({
    playlists: z.array(z.url()).length(13),
    categories: z.tuple([z.literal("all"), z.literal("tilawat"), z.literal("intl"), z.literal("event")]),
    videos: z
      .array(
        z.strictObject({
          youtube: youtubeId,
          category: z.enum(["tilawat", "intl", "event"]),
          flag: z.string().regex(/^[a-z]{2}$/).optional(),
        }),
      )
      .length(24),
    social: z.array(z.strictObject({ href: z.url(), icon: z.enum(["youtube", "facebook"]) })).length(3),
  }),
  /** wide: two columns, as the old g-item.wide; top: cropped from the top, as the old img.top */
  gallery: z
    .array(picture.extend({ alt_bn: text, wide: z.literal(true).optional(), top: z.literal(true).optional() }))
    .length(10),
  admission: z.strictObject({ phones: z.array(z.array(mobile).min(1)).length(2), whatsapp: z.url() }),
  support: z.strictObject({ phone: mobile, whatsapp: z.url() }),
  contact: z.strictObject({
    phones: z.array(mobile).length(3),
    map: z.url().startsWith("https://maps.google.com/maps?"),
    /** The contact form opens WhatsApp with the old script's message, in Bengali on all three
     * pages (owner, 2026-12-12): the greeting, then "নাম: …", "মোবাইল: …", a blank line, the message. */
    whatsapp: z.strictObject({
      to: z.url().startsWith("https://wa.me/"),
      greeting: text,
      name: text,
      phone: text,
    }),
  }),
  footer: z.strictObject({
    quick: z.array(anchor).length(5),
    social: z.array(socialKey).length(4),
    system: z.array(sitePath).length(5),
  }),
});

// ---------------------------------------------------------------------------
// content/pages/apply.json — words for the top of /apply (Phase 3), moved from the old
// admission landing page (docs/11-HOMEPAGE.md §6, "Moved, not deleted").
// ---------------------------------------------------------------------------
export const applyPageSchema = z.strictObject({
  ...comment,
  reviewed,
  intro: z.strictObject({ heading: text, text, session_line: text }),
  registration: z.strictObject({ open: text }),
  steps: z.strictObject({
    heading: text,
    items: z.array(z.strictObject({ title: text, text })).length(5),
  }),
  bring: z.strictObject({ heading: text, items: z.array(text).min(1) }),
});

// ---------------------------------------------------------------------------
// content/pages/status.json — /status, where a family follows its application (Phase 7).
// ---------------------------------------------------------------------------
const STATUS_NOTES = ["pending", "exam_scheduled", "exam_done", "passed", "failed", "absent", "admitted", "cancelled"] as const;

export const statusPageSchema = z.strictObject({
  ...comment,
  reviewed,
  title: text,
  intro: text,
  reg_no: z.strictObject({ label: text, hint: text, invalid: text }),
  mobile: z.strictObject({ label: text, hint: text }),
  submit: text,
  pending: text,
  not_found: text,
  failed: text,
  result: z.strictObject({
    current: text, department: text, applied: text, exam: text, venue: text, marks: text,
    assigned_class: text, deadline: text, admission_no: text, cancel_reason: text, pdf_result: text, again: text,
  }),
  steps: z.strictObject({
    heading: text,
    items: z.array(text).length(5),
    state: z.strictObject({ done: text, current: text, upcoming: text, stopped: text, skipped: text }),
  }),
  notes: z.strictObject(Object.fromEntries(STATUS_NOTES.map((s) => [s, text])) as Record<(typeof STATUS_NOTES)[number], typeof text>),
  help: text,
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
  /** The 404 page (src/app/global-not-found.tsx). */
  not_found: z.strictObject({ ...comment, text }),
  theme: z.strictObject({ ...comment, to_dark: text, to_light: text }),
});

/** content/pdf.json: the words of the application PDF and the result sheet (docs/03 → PDFs). */
const withPlaceholders = (...names: string[]) =>
  text.refine((s) => names.every((n) => s.includes(`{${n}}`)), `needs {${names.join("}, {")}}`);
export const pdfSchema = z.strictObject({
  ...comment,
  reviewed,
  empty: text,
  phones_label: text,
  reg_no_label: text,
  session_line: withPlaceholders("session_label"),
  page: withPlaceholders("page", "pages"),
  application: z.strictObject({
    title: text,
    applied_on: text,
    photo_box: text,
    pledges_line: withPlaceholders("date"),
    signatures: z.tuple([text, text]),
    office_title: text,
    footer: text,
  }),
  result: z.strictObject({
    title: text,
    published_on: text,
    details_title: text,
    result_title: text,
    labels: z.strictObject({
      student_name: text,
      father_name: text,
      department: text,
      exam_at: text,
      result: text,
      marks: text,
      assigned_class: text,
      remark: text,
      deadline: text,
    }),
    marks_value: withPlaceholders("marks", "total"),
    bring_title: text,
    bring_this: text,
    signatures: z.tuple([text, text]),
    footer_passed: text,
  }),
});

/**
 * content/admin.json: the admin's words, grouped by screen. Every leaf is a non-empty string (or
 * a list of them); the shape itself is read from the JSON's own type (src/lib/content/index.ts),
 * so a word the code asks for that the file lacks fails the typecheck.
 */
type TextTree = { [key: string]: string | string[] | TextTree };
const textTree: z.ZodType<TextTree> = z.lazy(() =>
  z.record(z.string(), z.union([text, z.array(text).min(1), textTree])),
);
export const adminSchema = z.object({ ...comment, reviewed }).catchall(textTree);

// content/site/{bn,en,ar}.json — the multi-page site's new words (docs/plans/site-pages.md):
// page descriptions and intros, the home glimpses' buttons, and the new sections. Words in
// square brackets are sample slots; content/site/data.json says which sections are samples.
const sitePage = z.strictObject({ description: text, intro: text, more: text });
const slotRow = z.strictObject({ label: text, value: text });
const slotItem = z.strictObject({ label: text.optional(), title: text, lines: z.array(text).min(1).max(3) });
const rowsSection = z.strictObject({ title: text, intro: text, rows: z.array(slotRow).min(2).max(8) });
const itemsSection = z.strictObject({ title: text, intro: text, items: z.array(slotItem).min(2).max(8) });
export const SAMPLE_SECTIONS = [
  "history",
  "teachers",
  "campus",
  "department_details",
  "routine",
  "notices",
  "albums",
  "calendar",
  "residential",
  "office_hours",
] as const;
export const siteLanguageSchema = z.strictObject({
  ...comment,
  reviewed,
  breadcrumb: text,
  /** The contact page's map box: Google's map loads only when this is pressed (D6-18). */
  map_show: text,
  sample: z.strictObject({ chip: text, note: text }),
  pages: z.strictObject({
    about: sitePage,
    departments: sitePage,
    achievements: sitePage,
    media: sitePage,
    gallery: sitePage,
    admission: sitePage,
    contact: sitePage,
  }),
  sections: z.strictObject({
    history: rowsSection,
    teachers: itemsSection,
    campus: itemsSection,
    department_details: rowsSection,
    routine: rowsSection.extend({ columns: z.tuple([text, text]) }),
    years: z.strictObject({ title: text, intro: text, no_year: text }),
    notices: itemsSection,
    albums: itemsSection,
    /** English and Arabic only: Bengali reads the steps from content/pages/apply.json */
    steps: z
      .strictObject({
        title: text,
        items: z.array(z.strictObject({ title: text, text })).length(5),
      })
      .optional(),
    calendar: rowsSection,
    residential: itemsSection,
    office_hours: rowsSection,
  }),
});
export const siteDataSchema = z.strictObject({
  ...comment,
  reviewed,
  sections: z.strictObject(
    Object.fromEntries(SAMPLE_SECTIONS.map((k) => [k, z.enum(["sample", "ready"])])) as Record<
      (typeof SAMPLE_SECTIONS)[number],
      z.ZodEnum<{ sample: "sample"; ready: "ready" }>
    >,
  ),
});

export const CONTENT_SCHEMAS = {
  "site.json": siteSchema,
  "form.json": formSchema,
  "pledges.json": pledgesSchema,
  "locations.json": locationsSchema,
  "messages.json": messagesSchema,
  "departments.sample.json": sampleDepartmentsSchema,
  "home/bn.json": homeLanguageSchema,
  "home/en.json": homeLanguageSchema,
  "home/ar.json": homeLanguageSchema,
  "home/data.json": homeDataSchema,
  "site/bn.json": siteLanguageSchema,
  "site/en.json": siteLanguageSchema,
  "site/ar.json": siteLanguageSchema,
  "site/data.json": siteDataSchema,
  "pages/apply.json": applyPageSchema,
  "pages/legal.json": legalPagesSchema,
  "pages/status.json": statusPageSchema,
  "ui.json": uiSchema,
  "pdf.json": pdfSchema,
  "admin.json": adminSchema,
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
export type HomeContent = z.infer<typeof homeLanguageSchema>;
export type HomeData = z.infer<typeof homeDataSchema>;
export type SiteText = z.infer<typeof siteLanguageSchema>;
export type SampleSection = (typeof SAMPLE_SECTIONS)[number];
export type HomeRun = HomeContent["about"]["lead"][number];
export type HomeIcon = (typeof HOME_ICONS)[number];
export type ApplyPageContent = z.infer<typeof applyPageSchema>;
export type StatusPageContent = z.infer<typeof statusPageSchema>;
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
