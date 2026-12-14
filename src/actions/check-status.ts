"use server";

// /status's Server Action (docs/02 → "Status"; docs/06 → "Public forms and routes"). In order:
//   1. honeypot "website" filled, or sent under 3 seconds after the form appeared → the generic
//      "not found", nothing looked up;
//   2. the per-IP limit (15 per 10 minutes; the IP is never stored or logged);
//   3. Zod: the registration number's shape and an 11-digit mobile (Bengali digits accepted);
//   4. Turnstile, verified with Cloudflare (action "status");
//   5. application_status_lookup() with the secret key: the number AND the guardian's mobile or
//      WhatsApp must match. A wrong pair gets one message that does not say which part was wrong.
//      Marks, class and the last date to enrol come only once the result is published (the
//      function leaves them out before).
// Nothing is logged but an error code.
import { headers } from "next/headers";
import { z } from "zod";

import { formatDate, formatExamDate, normalizeMobile, toBn, toEn } from "@/lib/bn";
import { form, messages, statusPage } from "@/lib/content";
import { allowStatusCheck } from "@/lib/forms/limits";
import { verifyTurnstile } from "@/lib/forms/turnstile";
import type { LookupStatus } from "@/lib/status-timeline";
import { secretClient } from "@/lib/supabase/secret";

const MIN_FILL_MS = 3000;
const REG_NO = /^MFQ-\d{2}-\d{4,6}$/;
const p = statusPage;

export type StatusView = {
  reg_no: string;
  student_name: string;
  status: LookupStatus;
  status_label: string;
  department: string;
  applied: string;
  exam: string | null;
  venue: string | null;
  had_exam: boolean;
  marks: string | null;
  assigned_class: string | null;
  deadline: string | null;
  admission_no: string | null;
  cancel_reason: string | null;
  result_published: boolean;
  token: string;
};

export type CheckResult =
  | { status: "found"; view: StatusView }
  | { status: "invalid"; errors: Record<string, string> }
  | { status: "error"; message: string };

const schema = z.object({
  reg_no: z
    .string()
    .max(20)
    .transform((v) => toEn(v).trim().toUpperCase().replace(/\s+/g, ""))
    .refine((v) => REG_NO.test(v), p.reg_no.invalid),
  mobile: z
    .string()
    .max(20)
    .transform((v, ctx) => {
      const m = normalizeMobile(v);
      if (!m) {
        ctx.addIssue({ code: "custom", message: v.trim() ? form.messages.mobile.operator : form.messages.mobile.empty });
        return z.NEVER;
      }
      return m;
    }),
});

type Lookup = {
  reg_no: string;
  student_name: string;
  status: LookupStatus;
  department: string;
  class_level: string | null;
  applied_at: string;
  exam_at: string | null;
  exam_venue: string | null;
  result_published: boolean;
  marks_obtained: number | null;
  total_marks: number | null;
  assigned_class: string | null;
  admission_deadline: string | null;
  admission_no: string | null;
  cancel_reason: string | null;
  access_token: string;
};

const num = (n: number) => toBn(String(Number(n)));

export async function checkStatus(data: FormData): Promise<CheckResult> {
  // 1. Bots: the same answer as a wrong pair.
  const website = data.get("website");
  const started = Number(data.get("started_at"));
  if ((typeof website === "string" && website !== "") || !started || Date.now() - started < MIN_FILL_MS) {
    return { status: "error", message: p.not_found };
  }

  // 2. Per-IP limit
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null;
  if (!allowStatusCheck(ip)) return { status: "error", message: form.messages.server.rate_limit };

  // 3. The schema
  const parsed = schema.safeParse({ reg_no: String(data.get("reg_no") ?? ""), mobile: String(data.get("mobile") ?? "") });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "");
      if (key && !errors[key]) errors[key] = issue.message;
    }
    return { status: "invalid", errors };
  }

  // 4. Turnstile
  const token = data.get("cf-turnstile-response");
  if (!(await verifyTurnstile(typeof token === "string" ? token : null, "status"))) {
    return { status: "error", message: form.messages.turnstile };
  }

  // 5. The lookup
  const db = secretClient();
  if (!db) return { status: "error", message: p.failed };
  const { data: found, error } = await db.rpc("application_status_lookup", { p_reg_no: parsed.data.reg_no, p_mobile: parsed.data.mobile });
  if (error) {
    console.error(`status lookup failed (${error.code || "unknown"})`);
    return { status: "error", message: p.failed };
  }
  if (!found) return { status: "error", message: p.not_found };
  const a = found as unknown as Lookup;
  const published = a.result_published;
  return {
    status: "found",
    view: {
      reg_no: a.reg_no,
      student_name: a.student_name,
      status: a.status,
      status_label: messages.status_labels[a.status] ?? a.status,
      department: a.class_level ? `${a.department} — ${a.class_level}` : a.department,
      applied: formatDate(a.applied_at),
      exam: a.exam_at ? formatExamDate(a.exam_at) : null,
      venue: a.exam_at ? a.exam_venue : null,
      had_exam: Boolean(a.exam_at),
      marks: published && a.marks_obtained !== null && a.total_marks !== null ? `${num(a.marks_obtained)} / ${num(a.total_marks)}` : null,
      assigned_class: published ? a.assigned_class : null,
      deadline: published && a.admission_deadline ? formatDate(a.admission_deadline) : null,
      admission_no: a.status === "admitted" ? a.admission_no : null,
      cancel_reason: a.status === "cancelled" ? a.cancel_reason : null,
      result_published: published,
      token: a.access_token,
    },
  };
}
