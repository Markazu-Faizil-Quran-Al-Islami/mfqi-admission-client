// Sends one email and records it in email_log (docs/04-ARCHITECTURE.md → "A family applies", 7,
// and "Bulk exam scheduling"). Never throws: an application is saved whether or not its email
// leaves, and a failure stays visible in the email log, where staff can send it again.
// Nothing about the applicant is written to the server log: only the kind and the outcome.
import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { ApplicationRecord } from "@/lib/application-data";
import type { Database } from "@/lib/supabase/database.types";

import { buildEmail, type BuiltEmail, type EmailExtras, type EmailKind } from "./emails";
import { mailFrom, mailReplyTo, mailTransport, type Transport } from "./transport";

export type SendOutcome = "sent" | "failed" | "skipped";

export type SendInput = {
  kind: EmailKind;
  application: ApplicationRecord;
  extras: EmailExtras;
  /** Builds the attached PDF when the email has one; called only when there is a transport. */
  attachment?: () => Promise<Buffer>;
  /** The staff member who sent it; null for the registration email. */
  sentBy?: string | null;
  supabase: SupabaseClient<Database> | null;
  /** For tests; defaults to the configured transport. */
  transport?: Transport | null;
};

/** A short reason for the log, with any email address taken out (error.char_length ≤ 500). */
export function errorText(e: unknown): string {
  const err = e as { code?: string; responseCode?: number; message?: string };
  const head = [err.code, err.responseCode].filter(Boolean).join(" ");
  const message = String(err.message ?? e).replace(/[^\s<>"']+@[^\s<>"']+/g, "[address]");
  return `${head ? `${head}: ` : ""}${message}`.slice(0, 500);
}

const FILENAME: Record<NonNullable<BuiltEmail["attachment"]>, (regNo: string) => string> = {
  application_pdf: (r) => `${r}.pdf`,
  result_pdf: (r) => `${r}-result.pdf`,
};

export async function sendEmail(input: SendInput): Promise<SendOutcome> {
  const { kind, application: a } = input;
  const transport = input.transport === undefined ? mailTransport() : input.transport;
  let status: SendOutcome;
  let error: string | null = null;

  if (!transport) {
    status = "skipped";
    if (process.env.NODE_ENV === "development") console.info(`email skipped (no SMTP_HOST): ${kind}`);
  } else {
    try {
      const email = buildEmail(kind, a, input.extras);
      const attachments =
        email.attachment && input.attachment
          ? [{ filename: FILENAME[email.attachment](a.reg_no), content: await input.attachment(), contentType: "application/pdf" }]
          : [];
      await transport.send({
        from: mailFrom(),
        replyTo: mailReplyTo(),
        to: a.email,
        subject: email.subject,
        html: email.html,
        text: email.text,
        attachments,
      });
      status = "sent";
    } catch (e) {
      status = "failed";
      error = errorText(e);
      console.error(`email ${kind} failed`);
    }
  }

  if (input.supabase) {
    const { error: logError } = await input.supabase.from("email_log").insert({
      application_id: a.id,
      to_email: a.email,
      kind,
      status,
      error,
      sent_by: input.sentBy ?? null,
    });
    if (logError) console.error(`email_log insert failed (${logError.code || "unknown"})`);
  }
  return status;
}
