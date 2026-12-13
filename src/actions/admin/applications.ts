"use server";

// The applications' Server Actions (docs/02 → "Applications list", "One application";
// docs/04 → "Bulk exam scheduling"). Each starts with staffFor(permission); every change runs as
// the signed-in member, so the status trigger checks it and the audit trigger records who did it.
// The emails go through sendEmail (email_log with sent_by) and are also written to the audit log
// as email_sent. Nothing about an applicant reaches the server log.
import { emailKindsFor } from "@/lib/admin/email-kinds";
import type { FormState } from "@/lib/admin/form-state";
import { loadIds, loadList, loadRow, loadRows, MAX_ROWS, type FullRow } from "@/lib/admin/applications";
import { toCsv } from "@/lib/admin/csv";
import type { StaffContext } from "@/lib/admin/guard";
import { requireStaff } from "@/lib/admin/guard";
import { filterArg, type MatchFilter, matchOf, parseFilter } from "@/lib/admin/list-filter";
import { can } from "@/lib/admin/permissions";
import { staffFor } from "@/lib/admin/staff-action";
import { photoFor } from "@/lib/application-data";
import { admin as words } from "@/lib/content";
import { toEn } from "@/lib/digits";
import { buildEmail, type EmailKind } from "@/lib/mail/emails";
import { sendEmail, type SendOutcome } from "@/lib/mail/send";
import { renderApplicationPdf } from "@/lib/pdf/application";
import { officePhones } from "@/lib/pdf/response";
import { renderResultPdf } from "@/lib/pdf/result";
import { deletePhoto } from "@/lib/storage";
import type { Enums } from "@/lib/supabase/database.types";
import { secretClient } from "@/lib/supabase/secret";
import type { WhatsAppTemplate } from "@/lib/whatsapp";

const WHATSAPP_TEMPLATES: WhatsAppTemplate[] = ["received", "exam", "absent", "passed", "failed", "admitted"];

const w = words;
type Status = Enums<"application_status">;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isId = (v: unknown): v is string => typeof v === "string" && UUID.test(v);
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max + 1) : "");

/** Today in Dhaka as YYYY-MM-DD. */
const todayDhaka = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());

type Detail = { [key: string]: string | number | null | { [key: string]: string | number | string[] } };

async function logEvent(ctx: StaffContext, action: string, applicationId: string | null, detail: Detail) {
  const { error } = await ctx.supabase.rpc("log_event", { p_action: action, p_application_id: applicationId ?? undefined, p_detail: detail });
  if (error) console.error(`log_event ${action} failed (${error.code || "unknown"})`);
}

/** Sends one email for a full row, with its PDF when the email has one; logs it. */
async function sendFor(ctx: StaffContext, row: FullRow, kind: EmailKind, phones: string, note?: string | null): Promise<SendOutcome> {
  const attachment =
    kind === "registration" || kind === "exam_schedule"
      ? async () => renderApplicationPdf(row, { photo: await photoFor(row.photo_path), phones })
      : kind === "result_passed" || kind === "result_failed"
        ? async () => renderResultPdf(row, { photo: await photoFor(row.photo_path), phones })
        : undefined;
  const outcome = await sendEmail({ kind, application: row, extras: { phones, note }, attachment, sentBy: ctx.userId, supabase: ctx.supabase });
  if (outcome !== "skipped") await logEvent(ctx, "email_sent", row.id, { kind, status: outcome });
  return outcome;
}

/** Runs fn over items, n at a time. */
async function inPool<T>(items: T[], n: number, fn: (item: T) => Promise<void>): Promise<void> {
  let next = 0;
  const workers = Array.from({ length: Math.min(n, items.length) }, async () => {
    while (next < items.length) await fn(items[next++]);
  });
  await Promise.all(workers);
}

// -------------------------------------------------------------------------------------------
// Bulk exam scheduling: the browser sends at most 10 ids per call (docs/04).

export type ScheduleInput = { ids: string[]; date: string; time: string; venue: string; note: string };
export type ScheduleResult = {
  ok: boolean;
  message?: string;
  field?: "date" | "time" | "venue" | "note";
  sent: string[];
  failed: string[];
  notSent: string[];
  skipped: string[];
};

const none = (message: string, field?: ScheduleResult["field"]): ScheduleResult => ({ ok: false, message, field, sent: [], failed: [], notSent: [], skipped: [] });

export async function scheduleExam(input: ScheduleInput): Promise<ScheduleResult> {
  const r = await staffFor("contact");
  if ("denied" in r) return none(r.denied);
  const ids = Array.isArray(input?.ids) ? input.ids.filter(isId) : [];
  if (!ids.length || ids.length > 10) return none(w.common.failed);
  const date = toEn(text(input.date, 10));
  const time = toEn(text(input.time, 5));
  const venue = text(input.venue, 200);
  const note = text(input.note, 300);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || date < todayDhaka()) return none(w.schedule.date_invalid, "date");
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return none(w.schedule.time_invalid, "time");
  if (!venue) return none(w.schedule.venue_required, "venue");
  if (venue.length > 200) return none(w.common.too_long.replace("{max}", "২০০"), "venue");
  if (note.length > 300) return none(w.common.too_long.replace("{max}", "৩০০"), "note");

  const examAt = new Date(`${date}T${time}:00+06:00`).toISOString();
  const { data: updated, error } = await r.ctx.supabase
    .from("applications")
    .update({ status: "exam_scheduled", exam_at: examAt, exam_venue: venue })
    .in("id", ids)
    .in("status", ["pending", "exam_scheduled"])
    .select("id");
  if (error) return none(w.common.failed);
  const done = new Set((updated ?? []).map((u) => u.id));
  const skipped = ids.filter((id) => !done.has(id));

  const rows = done.size ? await loadRows(r.ctx, { ids: [...done] }) : [];
  if (rows === null) return { ...none(w.common.failed), skipped };
  const phones = await officePhones();
  const result: ScheduleResult = { ok: true, sent: [], failed: [], notSent: [], skipped };
  await inPool(rows, 4, async (row) => {
    const outcome = await sendFor(r.ctx, row, "exam_schedule", phones, note || null);
    (outcome === "sent" ? result.sent : outcome === "failed" ? result.failed : result.notSent).push(row.id);
  });
  if (result.sent.length) {
    await r.ctx.supabase.from("applications").update({ exam_notified_at: new Date().toISOString() }).in("id", result.sent);
  }
  return result;
}

/** Of the selected ids, those that can take an exam date (pending or scheduled), in order. */
export async function schedulePlan(ids: string[]): Promise<string[] | null> {
  const r = await staffFor("contact");
  if ("denied" in r || !Array.isArray(ids)) return null;
  const list = ids.filter(isId).slice(0, MAX_ROWS);
  if (!list.length) return [];
  const [a, b] = await Promise.all([
    loadIds(r.ctx, { status: "pending", ids: list }),
    loadIds(r.ctx, { status: "exam_scheduled", ids: list }),
  ]);
  if (!a || !b) return null;
  const ok = new Set([...a, ...b]);
  return list.filter((id) => ok.has(id));
}

/** The exam email as it will go to one application, for the dialog's preview. */
export async function previewScheduleEmail(input: Omit<ScheduleInput, "ids"> & { id: string }): Promise<{ subject: string; html: string } | null> {
  const r = await staffFor("contact");
  if ("denied" in r) return null;
  const row = await rowFor(r.ctx, input?.id);
  if (!row) return null;
  const date = toEn(text(input.date, 10));
  const time = toEn(text(input.time, 5));
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(date) && /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
  const examAt = valid ? new Date(`${date}T${time}:00+06:00`).toISOString() : null;
  const email = buildEmail(
    "exam_schedule",
    { ...row, status: "exam_scheduled", exam_at: examAt, exam_venue: text(input.venue, 200) || null },
    { phones: await officePhones(), note: text(input.note, 300) || null },
  );
  return { subject: email.subject, html: email.html };
}

/** The ids matching the list's filter, for "select all N matching" (at most 5000). */
export async function idsMatching(raw: Record<string, string | undefined>): Promise<string[] | null> {
  const ctx = await requireStaff();
  if (!can(ctx.role, "contact") && !can(ctx.role, "export")) return null;
  return loadIds(ctx, matchOf(parseFilter(raw ?? {})));
}

// -------------------------------------------------------------------------------------------
// One application

async function rowFor(ctx: StaffContext, id: unknown): Promise<FullRow | null> {
  return isId(id) ? loadRow(ctx, id) : null;
}

export async function sendEmailAgain(id: string, kind: string): Promise<FormState> {
  const r = await staffFor("contact");
  if ("denied" in r) return { message: r.denied };
  const row = await rowFor(r.ctx, id);
  if (!row) return { message: w.common.failed };
  const kinds = emailKindsFor(row);
  if (!kinds.includes(kind as EmailKind)) return { message: w.application.not_allowed };
  const outcome = await sendFor(r.ctx, row, kind as EmailKind, await officePhones());
  if (outcome === "sent" && kind === "exam_schedule") {
    await r.ctx.supabase.from("applications").update({ exam_notified_at: new Date().toISOString() }).eq("id", row.id);
  }
  if (outcome === "sent") return { ok: true, message: w.application.email_sent };
  return { message: outcome === "failed" ? w.application.email_failed : w.application.email_not_configured };
}

export async function saveNote(_prev: FormState, data: FormData): Promise<FormState> {
  const r = await staffFor("contact");
  if ("denied" in r) return { message: r.denied };
  const id = data.get("id");
  const note = typeof data.get("note") === "string" ? String(data.get("note")).trim() : "";
  if (!isId(id)) return { message: w.common.failed };
  if (note.length > 2000) return { message: w.common.too_long.replace("{max}", "২০০০"), field: "note" };
  const { data: rows, error } = await r.ctx.supabase.from("applications").update({ staff_note: note || null }).eq("id", id).select("id");
  if (error || !rows?.length) return { message: w.common.failed };
  return { ok: true, message: w.application.note_saved };
}

const CANCELLABLE = ["pending", "exam_scheduled", "passed", "failed", "admitted"];

export async function cancelApplication(_prev: FormState, data: FormData): Promise<FormState> {
  const ctx = await requireStaff();
  const row = await rowFor(ctx, data.get("id"));
  if (!row) return { message: w.common.failed };
  if (!can(ctx.role, row.status === "admitted" ? "cancel_admitted" : "manage")) return { message: w.common.no_permission_body };
  if (!CANCELLABLE.includes(row.status)) return { message: w.application.not_allowed };
  const reason = text(data.get("reason"), 300);
  if (!reason) return { message: w.application.cancel_reason_required, field: "reason" };
  if (reason.length > 300) return { message: w.common.too_long.replace("{max}", "৩০০"), field: "reason" };

  const { data: rows, error } = await ctx.supabase
    .from("applications")
    .update({ status: "cancelled", cancel_reason: reason })
    .eq("id", row.id)
    .eq("status", row.status as Status)
    .select("id");
  if (error || !rows?.length) return { message: error?.code === "23514" ? w.application.not_allowed : w.common.failed };
  const outcome = await sendFor(ctx, { ...row, status: "cancelled", cancel_reason: reason }, "cancelled", await officePhones());
  const tail = outcome === "sent" ? "" : ` ${outcome === "failed" ? w.application.email_failed : w.application.email_not_configured}`;
  return { ok: true, message: `${w.application.cancelled_done}${tail}` };
}

export async function restoreApplication(id: string): Promise<FormState> {
  const r = await staffFor("manage");
  if ("denied" in r) return { message: r.denied };
  const row = await rowFor(r.ctx, id);
  if (!row) return { message: w.common.failed };
  if (row.status !== "absent" && row.status !== "cancelled") return { message: w.application.not_allowed };
  const { data: rows, error } = await r.ctx.supabase
    .from("applications")
    .update({ status: "pending", cancel_reason: null })
    .eq("id", row.id)
    .eq("status", row.status as Status)
    .select("id");
  if (error?.code === "23505") return { message: w.application.restore_duplicate };
  if (error || !rows?.length) return { message: w.common.failed };
  return { ok: true, message: w.application.restored };
}

export async function deleteApplication(_prev: FormState, data: FormData): Promise<FormState> {
  const r = await staffFor("delete");
  if ("denied" in r) return { message: r.denied };
  const row = await rowFor(r.ctx, data.get("id"));
  if (!row) return { message: w.common.failed };
  const typed = toEn(text(data.get("confirm"), 40)).toUpperCase();
  if (typed !== row.reg_no) return { message: w.application.delete_mismatch, field: "confirm" };
  const { data: rows, error } = await r.ctx.supabase.from("applications").delete().eq("id", row.id).select("id");
  if (error || !rows?.length) return { message: w.common.failed };
  const secret = secretClient();
  if (row.photo_path && secret) await deletePhoto(secret, row.photo_path);
  return { ok: true, message: w.application.deleted };
}

// -------------------------------------------------------------------------------------------
// CSV export (super admin), the WhatsApp click and the PDF click.

export type ExportResult = { ok: boolean; message: string; csv?: string; filename?: string };

export async function exportCsv(input: { ids?: string[]; filter?: Record<string, string | undefined> }): Promise<ExportResult> {
  const r = await staffFor("export");
  if ("denied" in r) return { ok: false, message: r.denied };
  let p: MatchFilter & { ids?: string[] };
  if (Array.isArray(input?.ids)) {
    const ids = input.ids.filter(isId);
    if (!ids.length) return { ok: false, message: w.common.failed };
    if (ids.length > MAX_ROWS) return { ok: false, message: w.applications.export_too_many };
    p = { ids };
  } else {
    const filter = matchOf(parseFilter(input?.filter ?? {}));
    const count = await loadList(r.ctx, { ...filter, page: 1, size: 25 });
    if (!count) return { ok: false, message: w.common.failed };
    if (count.total > MAX_ROWS) return { ok: false, message: w.applications.export_too_many };
    p = filter;
  }
  const rows = await loadRows(r.ctx, p);
  if (!rows) return { ok: false, message: w.common.failed };
  await logEvent(r.ctx, "export", null, { count: rows.length, by: p.ids ? "selection" : "filter", filter: p.ids ? null : filterArg(p) });
  const csv = toCsv(rows);
  return {
    ok: true,
    message: w.applications.export_done.replace("{count}", new Intl.NumberFormat("bn-BD").format(rows.length)),
    csv,
    filename: `mfqi-applications-${new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date())}.csv`,
  };
}

export async function logWhatsApp(id: string, template: string): Promise<void> {
  const r = await staffFor("contact");
  if ("denied" in r || !isId(id) || !WHATSAPP_TEMPLATES.includes(template as WhatsAppTemplate)) return;
  await logEvent(r.ctx, "whatsapp_opened", id, { template });
}

export async function logPdf(id: string, kind: "application" | "result"): Promise<void> {
  const r = await staffFor("view");
  if ("denied" in r || !isId(id) || (kind !== "application" && kind !== "result")) return;
  await logEvent(r.ctx, "pdf_downloaded", id, { kind });
}
