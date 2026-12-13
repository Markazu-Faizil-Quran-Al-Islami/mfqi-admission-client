// Which emails staff may send again for an application in each status (docs/02 → "One
// application": "ইমেইল আবার পাঠান (choose which)"). The copy of the application can always go
// again; the status's own email only once that step is real for the family: a result email only
// after the result is published, so a resend never tells a family a result early.
import type { EmailKind } from "@/lib/mail/emails";

type Subject = { status: string; result_published_at: string | null; exam_at: string | null };

export function emailKindsFor(a: Subject): EmailKind[] {
  const published = Boolean(a.result_published_at);
  const own: EmailKind | null =
    a.status === "exam_scheduled" && a.exam_at
      ? "exam_schedule"
      : a.status === "absent"
        ? "absent_cancelled"
        : a.status === "passed" && published
          ? "result_passed"
          : a.status === "failed" && published
            ? "result_failed"
            : a.status === "admitted"
              ? "admission_confirmed"
              : a.status === "cancelled"
                ? "cancelled"
                : null;
  return own ? [own, "registration"] : ["registration"];
}

/** Statuses a bulk "exam date and email" applies to (docs/02: pending and scheduled rows). */
export const SCHEDULABLE = ["pending", "exam_scheduled"] as const;
export const canSchedule = (status: string) => (SCHEDULABLE as readonly string[]).includes(status);
