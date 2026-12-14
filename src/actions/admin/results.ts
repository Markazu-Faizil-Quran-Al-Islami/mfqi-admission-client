"use server";

// Exam day, results and enrolment (docs/01 → "The admission workflow", steps 5–8; docs/02 →
// "Exam day"). Every change runs as the signed-in member: the status trigger checks the move and
// the role (docs/05 → "Status rules"), the audit trigger records who did it. Emails go through
// sendFor (email_log with sent_by, and an email_sent audit row).
import { inPool, isId, sendFor, text, todayDhaka } from "@/lib/admin/action-helpers";
import { loadIds, loadRow, loadRows, type FullRow } from "@/lib/admin/applications";
import { BATCH, batchRefused, type BatchResult } from "@/lib/admin/batch";
import { canEnrol } from "@/lib/admin/enrol";
import type { FormState } from "@/lib/admin/form-state";
import type { StaffContext } from "@/lib/admin/guard";
import { staffFor } from "@/lib/admin/staff-action";
import { admin as words } from "@/lib/content";
import { toEn } from "@/lib/digits";
import type { EmailKind } from "@/lib/mail/emails";
import { officePhones } from "@/lib/pdf/response";
import type { Enums } from "@/lib/supabase/database.types";

const w = words;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const RESULT_FROM = ["exam_scheduled", "passed", "failed"] as const;

const num = (v: unknown): number | null => {
  if (typeof v !== "string" || !v.trim()) return null;
  const n = Number(toEn(v.trim()));
  return Number.isFinite(n) ? n : null;
};

// -------------------------------------------------------------------------------------------
// One row of the exam-day table: the result, or absent.

export async function saveResult(_prev: FormState, data: FormData): Promise<FormState> {
  const r = await staffFor("results");
  if ("denied" in r) return { message: r.denied };
  const id = data.get("id");
  const row = isId(id) ? await loadRow(r.ctx, id) : null;
  if (!row) return { message: w.common.failed };
  if (!(RESULT_FROM as readonly string[]).includes(row.status) || !row.exam_at) return { message: w.application.not_allowed };
  // A published result has reached the family; it is not changed from the exam-day table (D7-2).
  if (row.result_published_at) return { message: w.results.locked };

  const total = num(data.get("total_marks"));
  const marks = num(data.get("marks_obtained"));
  const outcome = data.get("outcome");
  const remark = text(data.get("remark"), 500);
  if (total === null || total <= 0 || total > 1000) return { message: w.results.total_invalid, field: "total_marks" };
  if (marks === null || marks < 0 || marks > total) return { message: w.results.marks_invalid, field: "marks_obtained" };
  if (outcome !== "passed" && outcome !== "failed") return { message: w.results.outcome_required, field: "outcome" };
  if (remark.length > 500) return { message: w.common.too_long.replace("{max}", "৫০০"), field: "remark" };

  let assigned: string | null = null;
  let deadline: string | null = null;
  if (outcome === "passed") {
    const cls = data.get("assigned_class");
    assigned = isId(cls) ? cls : null;
    const d = toEn(String(data.get("admission_deadline") ?? "").trim());
    if (!DATE.test(d) || d < todayDhaka()) return { message: w.results.deadline_invalid, field: "admission_deadline" };
    deadline = d;
  }

  const { data: rows, error } = await r.ctx.supabase
    .from("applications")
    .update({
      status: outcome,
      marks_obtained: marks,
      total_marks: total,
      examiner_remark: remark || null,
      assigned_class_id: assigned,
      admission_deadline: deadline,
      examined_by: r.ctx.userId,
      examined_at: new Date().toISOString(),
    })
    .eq("id", row.id)
    .in("status", [...RESULT_FROM])
    .is("result_published_at", null)
    .select("id");
  if (error || !rows?.length) return { message: error?.code === "23514" || error?.code === "42501" ? w.application.not_allowed : w.common.failed };
  return { ok: true, message: w.results.saved };
}

/** Sends one email per row, four at a time, and sorts the outcomes. */
async function sendAll(ctx: StaffContext, rows: FullRow[], kindOf: (row: FullRow) => EmailKind, skipped: string[]): Promise<BatchResult> {
  const phones = await officePhones();
  const result: BatchResult = { ok: true, sent: [], failed: [], notSent: [], skipped };
  await inPool(rows, 4, async (row) => {
    const outcome = await sendFor(ctx, row, kindOf(row), phones);
    (outcome === "sent" ? result.sent : outcome === "failed" ? result.failed : result.notSent).push(row.id);
  });
  return result;
}

/**
 * The rows to email after a bulk change: those the change just made, and on a retry (the email
 * failed the first time) those already in the new state. Everything else is skipped.
 */
async function toEmail(ctx: StaffContext, ids: string[], changed: string[], retry: boolean, already: (row: FullRow) => boolean) {
  const done = new Set(changed);
  if (retry) {
    const rows = await loadRows(ctx, { ids });
    if (rows === null) return null;
    for (const row of rows) if (already(row)) done.add(row.id);
  }
  const rows = done.size ? await loadRows(ctx, { ids: [...done] }) : [];
  return rows === null ? null : { rows, skipped: ids.filter((id) => !done.has(id)) };
}

/** Marks scheduled applications absent and sends each the "absent, registration cancelled" email. */
async function absent(ctx: StaffContext, ids: string[], retry = false): Promise<BatchResult> {
  const { data: updated, error } = await ctx.supabase.from("applications").update({ status: "absent" }).in("id", ids).eq("status", "exam_scheduled").select("id");
  if (error) return batchRefused(w.common.failed);
  const plan = await toEmail(ctx, ids, (updated ?? []).map((u) => u.id), retry, (row) => row.status === "absent");
  if (!plan) return batchRefused(w.common.failed);
  return sendAll(ctx, plan.rows, () => "absent_cancelled", plan.skipped);
}

/** One applicant who did not come (examiner or manager). */
export async function markAbsent(id: string): Promise<FormState> {
  const r = await staffFor("results");
  if ("denied" in r) return { message: r.denied };
  if (!isId(id)) return { message: w.common.failed };
  const res = await absent(r.ctx, [id]);
  if (!res.ok) return { message: res.message };
  if (res.skipped.length) return { message: w.application.not_allowed };
  const tail = res.failed.length ? ` ${w.application.email_failed}` : res.notSent.length ? ` ${w.application.email_not_configured}` : "";
  return { ok: true, message: `${w.results.absent_done}${tail}` };
}

// -------------------------------------------------------------------------------------------
// Bulk, per exam date (managers): everyone who did not come, and the results.

const idsOf = (v: unknown): string[] | null => (Array.isArray(v) && v.length <= BATCH && v.every(isId) ? (v as string[]) : null);

/** The ids still scheduled on that date, for "mark everyone absent". */
export async function absentPlan(date: string): Promise<string[] | null> {
  const r = await staffFor("manage");
  if ("denied" in r || !DATE.test(date)) return null;
  return loadIds(r.ctx, { exam_date: date, status: "exam_scheduled" });
}

export async function markAbsentMany(input: { ids: string[]; retry?: boolean }): Promise<BatchResult> {
  const r = await staffFor("manage");
  if ("denied" in r) return batchRefused(r.denied);
  const ids = idsOf(input?.ids);
  if (!ids) return batchRefused(w.common.failed);
  return absent(r.ctx, ids, input.retry === true);
}

/** The ids on that date with a saved, unpublished result. */
export async function publishPlan(date: string): Promise<string[] | null> {
  const r = await staffFor("manage");
  if ("denied" in r || !DATE.test(date)) return null;
  const [passed, failed] = await Promise.all([
    loadIds(r.ctx, { exam_date: date, status: "passed", published: "no" }),
    loadIds(r.ctx, { exam_date: date, status: "failed", published: "no" }),
  ]);
  return passed && failed ? [...passed, ...failed] : null;
}

/** Publishes the results of up to BATCH applications and sends each its result email with the result sheet. */
export async function publishResults(input: { ids: string[]; retry?: boolean }): Promise<BatchResult> {
  const r = await staffFor("manage");
  if ("denied" in r) return batchRefused(r.denied);
  const ids = idsOf(input?.ids);
  if (!ids) return batchRefused(w.common.failed);
  const { data: updated, error } = await r.ctx.supabase
    .from("applications")
    .update({ result_published_at: new Date().toISOString() })
    .in("id", ids)
    .in("status", ["passed", "failed"])
    .is("result_published_at", null)
    .select("id");
  if (error) return batchRefused(w.common.failed);
  const published = (row: FullRow) => (row.status === "passed" || row.status === "failed") && !!row.result_published_at;
  const plan = await toEmail(r.ctx, ids, (updated ?? []).map((u) => u.id), input.retry === true, published);
  if (!plan) return batchRefused(w.common.failed);
  return sendAll(r.ctx, plan.rows, (row) => (row.status === "passed" ? "result_passed" : "result_failed"), plan.skipped);
}

// -------------------------------------------------------------------------------------------
// Enrolment (managers): দাখেলা নং and রশিদ নং.

export async function confirmAdmission(_prev: FormState, data: FormData): Promise<FormState> {
  const r = await staffFor("manage");
  if ("denied" in r) return { message: r.denied };
  const id = data.get("id");
  const row = isId(id) ? await loadRow(r.ctx, id) : null;
  if (!row) return { message: w.common.failed };
  if (!canEnrol(row)) return { message: w.application.not_allowed };
  const admissionNo = toEn(text(data.get("admission_no"), 40));
  const receiptNo = toEn(text(data.get("receipt_no"), 40));
  if (!admissionNo) return { message: w.enrol.admission_no_required, field: "admission_no" };
  if (admissionNo.length > 40) return { message: w.common.too_long.replace("{max}", "৪০"), field: "admission_no" };
  if (receiptNo.length > 40) return { message: w.common.too_long.replace("{max}", "৪০"), field: "receipt_no" };

  const { data: rows, error } = await r.ctx.supabase
    .from("applications")
    .update({ status: "admitted", admission_no: admissionNo, receipt_no: receiptNo || null, admitted_at: new Date().toISOString() })
    .eq("id", row.id)
    .eq("status", row.status as Enums<"application_status">)
    .select("id");
  if (error || !rows?.length) return { message: error?.code === "23514" ? w.application.not_allowed : w.common.failed };

  let tail = "";
  if (data.get("send_email") === "on") {
    const fresh = await loadRow(r.ctx, row.id);
    const outcome = fresh ? await sendFor(r.ctx, fresh, "admission_confirmed", await officePhones()) : "failed";
    if (outcome === "failed") tail = ` ${w.application.email_failed}`;
    else if (outcome === "skipped") tail = ` ${w.application.email_not_configured}`;
  }
  return { ok: true, message: `${w.enrol.done}${tail}` };
}
