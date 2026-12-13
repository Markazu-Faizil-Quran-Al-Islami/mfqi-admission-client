// One application as the PDFs and the emails need it (docs/04-ARCHITECTURE.md → "PDFs"): read by
// its 64-character access token through application_by_token() with the secret key, the photo
// from the private bucket, and every date and number formatted in Bengali (bn-BD, Asia/Dhaka).
// Server-only: it uses the secret key and holds an applicant's details. Nothing here is logged.
import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { formatDate, formatExamDate, toBn } from "@/lib/bn";
import { secretClient } from "@/lib/supabase/secret";
import type { Database } from "@/lib/supabase/database.types";

/** The row of public.applications plus the names application_by_token() joins in. */
export type ApplicationRecord = {
  id: string;
  reg_no: string;
  access_token: string;
  session_label: string;
  admission_type: "new" | "old";
  residency: "residential" | "non_residential";
  student_name: string;
  date_of_birth: string;
  birth_reg_no: string | null;
  father_name: string;
  father_occupation: string | null;
  mother_name: string;
  mother_occupation: string | null;
  guardian_name: string;
  guardian_relation: string;
  guardian_mobile: string;
  whatsapp: string;
  email: string;
  perm_address: string;
  perm_post_office: string;
  perm_upazila: string;
  perm_district: string;
  perm_division: string;
  pres_address: string;
  pres_post_office: string;
  pres_upazila: string;
  pres_district: string;
  pres_division: string;
  prev_institution: string | null;
  prev_institution_address: string | null;
  last_class_studied: string | null;
  last_exam_result: string | null;
  photo_path: string | null;
  pledge_accepted_at: string;
  status: string;
  exam_at: string | null;
  exam_venue: string | null;
  marks_obtained: number | null;
  total_marks: number | null;
  examiner_remark: string | null;
  result_published_at: string | null;
  admission_deadline: string | null;
  admission_no: string | null;
  cancel_reason: string | null;
  created_at: string;
  department: string;
  class_level: string | null;
  assigned_class: string | null;
};

export const TOKEN = /^[0-9a-f]{64}$/;

export async function applicationByToken(
  token: string,
  supabase: SupabaseClient<Database> | null = secretClient(),
): Promise<ApplicationRecord | null> {
  if (!TOKEN.test(token) || !supabase) return null;
  const { data, error } = await supabase.rpc("application_by_token", { p_token: token });
  if (error || !data || typeof data !== "object" || !("reg_no" in data)) return null;
  return data as unknown as ApplicationRecord;
}

/** The applicant's photo from the private bucket, or null (no photo, or it cannot be read). */
export async function photoFor(path: string | null, supabase: SupabaseClient<Database> | null = secretClient()): Promise<Buffer | null> {
  if (!path || !supabase) return null;
  const bucket = process.env.SUPABASE_PHOTO_BUCKET || "applicant-photos";
  const { data, error } = await supabase.storage.from(bucket).download(path);
  if (error || !data) return null;
  return Buffer.from(await data.arrayBuffer());
}

/** 01777754011 → ০১৭৭৭-৭৫৪০১১ */
export const showPhone = (p: string) => toBn(`${p.slice(0, 5)}-${p.slice(5)}`);

/** Department and class in one line: "কিতাব বিভাগ — মিজান", or the department alone. */
export const departmentLine = (a: Pick<ApplicationRecord, "department" | "class_level">) =>
  a.class_level ? `${a.department} — ${a.class_level}` : a.department;

/** Dates of an application in Bengali, ready to print. */
export function bnDates(a: ApplicationRecord) {
  return {
    applied_on: formatDate(a.created_at),
    date_of_birth: formatDate(a.date_of_birth),
    pledge: formatDate(a.pledge_accepted_at),
    exam_at: a.exam_at ? formatExamDate(a.exam_at) : null,
    published: a.result_published_at ? formatDate(a.result_published_at) : null,
    deadline: a.admission_deadline ? formatDate(a.admission_deadline) : null,
  };
}
