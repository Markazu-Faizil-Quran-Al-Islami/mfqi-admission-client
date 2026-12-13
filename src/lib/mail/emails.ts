// The seven emails (docs/03-CONTENT.md → "Emails"): every word from content/messages.json, the
// placeholders filled from one application. Pure: builds the subject, the HTML and the text, and
// says which PDF goes with it; sending and the email log are in ./send.ts.
import { bnDates, departmentLine, type ApplicationRecord } from "@/lib/application-data";
import { formatDate, toBn } from "@/lib/bn";
import { messages, pdf } from "@/lib/content";
import { siteUrl } from "@/lib/site-url";

import { type EmailParts, renderHtml, renderText } from "./template";

export type EmailKind = keyof typeof messages.emails;
export type Attachment = "application_pdf" | "result_pdf";

export type BuiltEmail = { kind: EmailKind; subject: string; html: string; text: string; attachment: Attachment | null };

export type EmailExtras = {
  /** The office phones, already in Bengali digits: "০১৭৭৭-৭৫৪০১১, ০১৬১২-২২২০২৬". */
  phones: string;
  /** The exam scheduling dialog's optional note (exam_schedule only). */
  note?: string | null;
};

const abs = (p: string) => new URL(p, siteUrl).toString();

export const pdfUrl = (kind: Attachment, token: string) =>
  abs(`/api/pdf/${kind === "result_pdf" ? "result" : "application"}/${token}`);

/** Fills {name} placeholders; a value that is missing prints as the empty mark, never as "{name}". */
export function fill(template: string, vars: Record<string, string | null | undefined>): string {
  return template.replace(/\{([a-z_]+)\}/g, (_, k: string) => vars[k] ?? pdf.empty);
}

function rowValues(kind: EmailKind, a: ApplicationRecord, d: ReturnType<typeof bnDates>, marks: string | null): (string | null)[] {
  switch (kind) {
    case "registration":
      return [a.reg_no, a.student_name, departmentLine(a)];
    case "exam_schedule":
      return [a.reg_no, a.student_name, departmentLine(a), d.exam_at, a.exam_venue];
    case "result_passed":
      return [a.reg_no, a.student_name, marks, a.assigned_class, d.deadline];
    case "result_failed":
      return [a.reg_no, a.student_name, marks, messages.status_labels.failed];
    case "admission_confirmed":
      return [a.reg_no, a.student_name, a.admission_no, a.assigned_class, a.session_label];
    case "cancelled":
      return [a.reg_no, a.student_name, a.cancel_reason];
    case "absent_cancelled":
      return [];
  }
}

export function buildEmail(kind: EmailKind, a: ApplicationRecord, extras: EmailExtras): BuiltEmail {
  const m = messages.emails[kind] as (typeof messages.emails)[EmailKind];
  const d = bnDates(a);
  const marks =
    a.marks_obtained === null
      ? null
      : fill(pdf.result.marks_value, { marks: toBn(a.marks_obtained), total: toBn(a.total_marks ?? 100) });
  const vars = {
    reg_no: a.reg_no,
    student_name: a.student_name,
    exam_date: a.exam_at ? formatDate(a.exam_at) : null,
    admission_deadline: d.deadline,
    phones: extras.phones,
    status_url: abs("/status"),
    admin_note: extras.note?.trim() || null,
  };

  const values = rowValues(kind, a, d, marks);
  const attachment = m.attachment ?? null;
  const parts: EmailParts = {
    greeting: messages.greeting,
    heading: fill(m.heading, vars),
    body: fill(m.body, vars),
    rows: (m.rows ?? []).map((label, i) => ({ label, value: values[i] ?? pdf.empty })),
    notice: m.notice ? fill(m.notice, vars) : undefined,
    note: m.optional_note && vars.admin_note ? fill(m.optional_note, vars) : undefined,
    after: m.after ? fill(m.after, vars) : undefined,
    button: m.button && attachment ? { label: m.button, url: pdfUrl(attachment, a.access_token) } : undefined,
    signature: messages.signature,
    footer: fill(messages.email_footer, vars),
  };
  const subject = fill(m.subject, vars);
  return { kind, subject, html: renderHtml(parts, subject), text: renderText(parts), attachment };
}

/** How many rows each email's values give, for the test that keeps them in step with content. */
export const rowCount = (kind: EmailKind, a: ApplicationRecord) => rowValues(kind, a, bnDates(a), null).length;
