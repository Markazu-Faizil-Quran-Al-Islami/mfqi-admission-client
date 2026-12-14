// Helpers the admin's Server Actions share (applications, Phase 6; results, Phase 7). Server-only:
// they send email and write the audit log as the signed-in member.
import "server-only";

import type { FullRow } from "@/lib/admin/applications";
import type { StaffContext } from "@/lib/admin/guard";
import { photoFor } from "@/lib/application-data";
import type { EmailKind } from "@/lib/mail/emails";
import { sendEmail, type SendOutcome } from "@/lib/mail/send";
import { renderApplicationPdf } from "@/lib/pdf/application";
import { renderResultPdf } from "@/lib/pdf/result";

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isId = (v: unknown): v is string => typeof v === "string" && UUID.test(v);
export const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max + 1) : "");

/** Today in Dhaka as YYYY-MM-DD. */
export const todayDhaka = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());

export type Detail = { [key: string]: string | number | null | { [key: string]: string | number | string[] } };

export async function logEvent(ctx: StaffContext, action: string, applicationId: string | null, detail: Detail) {
  const { error } = await ctx.supabase.rpc("log_event", { p_action: action, p_application_id: applicationId ?? undefined, p_detail: detail });
  if (error) console.error(`log_event ${action} failed (${error.code || "unknown"})`);
}

/** Sends one email for a full row, with its PDF when the email has one; logs it. */
export async function sendFor(ctx: StaffContext, row: FullRow, kind: EmailKind, phones: string, note?: string | null): Promise<SendOutcome> {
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
export async function inPool<T>(items: T[], n: number, fn: (item: T) => Promise<void>): Promise<void> {
  let next = 0;
  const workers = Array.from({ length: Math.min(n, items.length) }, async () => {
    while (next < items.length) await fn(items[next++]);
  });
  await Promise.all(workers);
}
