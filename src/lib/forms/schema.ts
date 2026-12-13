// The one application schema (docs/02-SITE-STRUCTURE.md → "Validation"; docs/06-SECURITY.md →
// "Bad input"), used in the browser on blur and on submit, and again in the Server Action.
//
// It has no content import: the page gives the browser the words and lists, and the action
// passes them from content/. The database repeats the important checks (mobile format, lengths,
// both pledges, the department and class rules), so this schema is the first line, not the last.
//
// The object's fields only read strings; every rule runs in one refinement, so a submit shows
// every wrong field at once (Zod skips an object's refinements while one of its fields fails).
//
// zod/mini, not classic zod: the same parser with a functional API that tree-shakes, so the form's
// JavaScript stays inside the /apply budget (docs/00-PERFORMANCE.md §4).
import * as z from "zod/mini";

import { toBn, toEn } from "@/lib/digits";

import { mobileError, typeMobile, type MobileWords } from "./mobile";

export type FormWords = {
  required: string;
  date_invalid: string;
  age_range: string;
  birth_reg_no: string;
  /** "সর্বোচ্চ {max} অক্ষর লেখা যাবে" */
  too_long: string;
  email: string;
  pledge: string;
  mobile: MobileWords;
};

export type SchemaOptions = {
  words: FormWords;
  /** content/locations.json: each division with its districts */
  divisions: readonly { name: string; districts: readonly string[] }[];
  /** content/form.json: the guardian relation options */
  relations: readonly string[];
  /** The departments that have active classes. The browser knows them (getPublicConfig()); the
   * server leaves this out and lets submit_application() decide (class_required). */
  departmentsWithClasses?: ReadonlySet<string>;
  /** Today in Asia/Dhaka as YYYY-MM-DD, for the age (tests pass a fixed day) */
  today?: string;
};

/** The ages a student may have on the day of applying (content/form.json → date_of_birth rule). */
export const AGE = { min: 3, max: 45 } as const;

/** The length limits of content/form.json (`max`), checked again by the database. */
export const MAX = {
  student_name: 120, father_name: 120, father_occupation: 80, mother_name: 120, mother_occupation: 80,
  guardian_name: 120, email: 160,
  perm_upazila: 80, perm_post_office: 80, perm_address: 200,
  pres_upazila: 80, pres_post_office: 80, pres_address: 200,
  prev_institution: 200, prev_institution_address: 200, last_class_studied: 80, last_exam_result: 160,
} as const;

/** Today's date in Asia/Dhaka, YYYY-MM-DD. */
export function dhakaToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(now);
}

/** Whole years from a YYYY-MM-DD birth date to a YYYY-MM-DD day. */
export function ageOn(birth: string, day: string): number {
  const [by, bm, bd] = birth.split("-").map(Number);
  const [ty, tm, td] = day.split("-").map(Number);
  return ty - by - (tm < bm || (tm === bm && td < bd) ? 1 : 0);
}

/** A YYYY-MM-DD string from the three selects, or null when the day does not exist. */
export function dateFromParts(day: string, month: string, year: string): string | null {
  const [d, m, y] = [Number(day), Number(month), Number(year)];
  if (!d || !m || !y) return null;
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/** The address fields of one address, without their prefix. */
export const ADDRESS_FIELDS = ["division", "district", "upazila", "post_office", "address"] as const;

const s = z.optional(z.string());

/** What the form sends: every value is a string (or absent), read straight from FormData. */
const raw = z.object({
  admission_type: s, residency: s, department_id: s, class_level_id: s,
  student_name: s, dob_day: s, dob_month: s, dob_year: s, birth_reg_no: s,
  father_name: s, father_occupation: s, mother_name: s, mother_occupation: s,
  guardian_name: s, guardian_relation: s, guardian_mobile: s, guardian_mobile_confirm: s,
  whatsapp: s, same_as_mobile: s, email: s,
  perm_division: s, perm_district: s, perm_upazila: s, perm_post_office: s, perm_address: s,
  same_as_permanent: s,
  pres_division: s, pres_district: s, pres_upazila: s, pres_post_office: s, pres_address: s,
  prev_institution: s, prev_institution_address: s, last_class_studied: s, last_exam_result: s,
  student_pledge: s, guardian_pledge: s,
});
type Raw = z.infer<typeof raw>;

const t = (v: string | undefined) => (v ?? "").trim();
const orNull = (v: string | undefined) => t(v) || null;

export function makeApplicationSchema({ words: w, divisions, relations, departmentsWithClasses, today }: SchemaOptions) {
  const rules = raw.check(
    z.superRefine((v, ctx) => {
      const issue = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
      const tooLong = (max: number) => w.too_long.replace("{max}", toBn(max));
      const need = (key: keyof Raw) => {
        if (!t(v[key])) issue(key, w.required);
      };
      const limit = (key: keyof typeof MAX) => {
        if (t(v[key]).length > MAX[key]) issue(key, tooLong(MAX[key]));
      };

      // ১ Admission
      if (v.admission_type !== "new" && v.admission_type !== "old") issue("admission_type", w.required);
      if (v.residency !== "residential" && v.residency !== "non_residential") issue("residency", w.required);
      need("department_id");
      // The class: shown and required exactly when the department has active classes.
      if (departmentsWithClasses?.has(t(v.department_id)) && !t(v.class_level_id)) issue("class_level_id", w.required);

      // ২ Student
      need("student_name");
      need("father_name");
      need("mother_name");
      if (!t(v.dob_day) || !t(v.dob_month) || !t(v.dob_year)) issue("date_of_birth", w.required);
      else {
        const date = dateFromParts(t(v.dob_day), t(v.dob_month), t(v.dob_year));
        if (!date) issue("date_of_birth", w.date_invalid);
        else {
          const age = ageOn(date, today ?? dhakaToday());
          if (age < AGE.min || age > AGE.max) issue("date_of_birth", w.age_range);
        }
      }
      const reg = toEn(t(v.birth_reg_no)).replace(/\s/g, "");
      if (reg && !/^[0-9]{10,20}$/.test(reg)) issue("birth_reg_no", w.birth_reg_no);

      // ৩ Guardian and contact: the present online form's mobile messages.
      need("guardian_name");
      if (!relations.includes(t(v.guardian_relation))) issue("guardian_relation", w.required);
      const guardian = mobileError(v.guardian_mobile ?? "", w.mobile);
      if (guardian) issue("guardian_mobile", guardian);
      const confirm = mobileError(v.guardian_mobile_confirm ?? "", w.mobile);
      if (confirm) issue("guardian_mobile_confirm", confirm);
      else if (!guardian && typeMobile(v.guardian_mobile_confirm ?? "") !== typeMobile(v.guardian_mobile ?? ""))
        issue("guardian_mobile_confirm", w.mobile.mismatch);
      if (v.same_as_mobile !== "on") {
        const whatsapp = mobileError(v.whatsapp ?? "", w.mobile);
        if (whatsapp) issue("whatsapp", whatsapp);
      }
      const email = t(v.email).toLowerCase();
      if (!email) issue("email", w.required);
      else if (email.length > MAX.email) issue("email", tooLong(MAX.email));
      else if (!z.regexes.email.test(email)) issue("email", w.email);

      // ৪ and ৫ Addresses: required, and the district must belong to the division.
      const address = (prefix: "perm" | "pres") => {
        const get = (f: (typeof ADDRESS_FIELDS)[number]) => t(v[`${prefix}_${f}`]);
        for (const f of ADDRESS_FIELDS) if (!get(f)) issue(`${prefix}_${f}`, w.required);
        const division = divisions.find((d) => d.name === get("division"));
        if (get("division") && !division) issue(`${prefix}_division`, w.required);
        if (division && get("district") && !division.districts.includes(get("district"))) issue(`${prefix}_district`, w.required);
      };
      address("perm");
      if (v.same_as_permanent !== "on") address("pres");

      for (const key of Object.keys(MAX) as (keyof typeof MAX)[]) {
        if (key === "email" || (key.startsWith("pres_") && v.same_as_permanent === "on")) continue;
        limit(key);
      }

      // ৭ Pledges
      if (v.student_pledge !== "on") issue("student_pledge", w.pledge);
      if (v.guardian_pledge !== "on") issue("guardian_pledge", w.pledge);
    }),
  );

  return z.pipe(
    rules,
    z.transform((v: Raw) => {
      const same = v.same_as_permanent === "on";
      const pres = (f: (typeof ADDRESS_FIELDS)[number]) => t(same ? v[`perm_${f}`] : v[`pres_${f}`]);
      const guardianMobile = typeMobile(v.guardian_mobile ?? "");
      return {
        admission_type: v.admission_type as "new" | "old",
        residency: v.residency as "residential" | "non_residential",
        department_id: t(v.department_id),
        class_level_id: orNull(v.class_level_id),
        student_name: t(v.student_name),
        date_of_birth: dateFromParts(t(v.dob_day), t(v.dob_month), t(v.dob_year)) as string,
        birth_reg_no: toEn(t(v.birth_reg_no)).replace(/\s/g, "") || null,
        father_name: t(v.father_name),
        father_occupation: orNull(v.father_occupation),
        mother_name: t(v.mother_name),
        mother_occupation: orNull(v.mother_occupation),
        guardian_name: t(v.guardian_name),
        guardian_relation: t(v.guardian_relation),
        guardian_mobile: guardianMobile,
        whatsapp: v.same_as_mobile === "on" ? guardianMobile : typeMobile(v.whatsapp ?? ""),
        email: t(v.email).toLowerCase(),
        perm_division: t(v.perm_division),
        perm_district: t(v.perm_district),
        perm_upazila: t(v.perm_upazila),
        perm_post_office: t(v.perm_post_office),
        perm_address: t(v.perm_address),
        pres_division: pres("division"),
        pres_district: pres("district"),
        pres_upazila: pres("upazila"),
        pres_post_office: pres("post_office"),
        pres_address: pres("address"),
        prev_institution: orNull(v.prev_institution),
        prev_institution_address: orNull(v.prev_institution_address),
        last_class_studied: orNull(v.last_class_studied),
        last_exam_result: orNull(v.last_exam_result),
        student_pledge: true,
        guardian_pledge: true,
      };
    }),
  );
}

export type Application = z.output<ReturnType<typeof makeApplicationSchema>>;

/** The first message for each field of a failed parse ("date_of_birth" for the three selects). */
export function fieldErrors(error: { issues: readonly { path: readonly PropertyKey[]; message: string }[] }): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !(key in out)) out[key] = issue.message;
  }
  return out;
}
