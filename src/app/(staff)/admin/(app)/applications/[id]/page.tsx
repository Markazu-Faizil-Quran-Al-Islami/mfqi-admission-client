// /admin/applications/[id] (docs/02 → "One application"): a student profile. "তালিকায় ফিরুন";
// the profile card (photo or initials, name, registration number, chips, status badge); the
// form's sections as titled label/value grids, the exam and the office block; the history
// (managers); a side panel that stays in view with the next action, the documents and messages,
// and the office note. A view is written to the audit log.
import { ArrowLeftIcon, CircleAlertIcon, CircleCheckIcon, CircleMinusIcon, MailIcon } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Avatar } from "@/components/admin/applications/avatar";
import { EmailDialog } from "@/components/admin/applications/email-dialog";
import { NextAction, NoteForm, PdfLink } from "@/components/admin/applications/profile-panel";
import { WhatsAppButton } from "@/components/admin/applications/whatsapp-button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge, type DisplayStatus } from "@/components/ui/status-badge";
import { loadHistory, loadRow, signedPhotos, type FullRow, type HistoryItem } from "@/lib/admin/applications";
import { emailKindsFor } from "@/lib/admin/email-kinds";
import { auditLabel } from "@/lib/admin/audit-label";
import { canEnrol } from "@/lib/admin/enrol";
import { fieldWords } from "@/lib/admin/field-words";
import { requireStaff } from "@/lib/admin/guard";
import { can } from "@/lib/admin/permissions";
import { examDay } from "@/lib/admin/results-data";
import { whatsappVars, whatsappWords } from "@/lib/admin/whatsapp-data";
import { bnDates } from "@/lib/application-data";
import { formatDateTime, toBn } from "@/lib/bn";
import { admin, form, messages, pdf } from "@/lib/content";
import { mailMaxPerMinute } from "@/lib/mail/transport";
import { answerOf } from "@/lib/pdf/application";
import { officePhones } from "@/lib/pdf/response";
import { cn } from "@/lib/utils";

export const metadata = { title: admin.applications.title };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const w = admin.application;
const statusLabel = (s: string) => messages.status_labels[s as keyof typeof messages.status_labels] ?? s;
const optionLabel = (column: string, value: string) => {
  const f = form.sections[0].fields.find((x) => x.column === column);
  const o = f?.options?.find((x) => typeof x !== "string" && x.value === value);
  return o && typeof o !== "string" ? o.label : value;
};
const office = (column: string) => form.office_use_only.fields.find((f) => f.column === column)?.label ?? column;

function Card({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("flex flex-col gap-4 rounded-lg bg-surface p-5 ring-1 ring-line", className)}>
      <h2 className="text-xl font-bold text-heading">{title}</h2>
      {children}
    </section>
  );
}

function Pairs({ items }: { items: { label: string; value: React.ReactNode; wide?: boolean; latin?: boolean }[] }) {
  return (
    <dl className="grid gap-x-6 gap-y-4 md:grid-cols-2 xl:grid-cols-3">
      {items.map((i) => (
        <div key={i.label} className={cn("flex min-w-0 flex-col gap-1", i.wide && "md:col-span-2")}>
          <dt className="text-sm text-muted">{i.label}</dt>
          <dd dir={i.latin ? "ltr" : undefined} className={cn("text-md break-words text-heading", i.latin && "text-start")}>
            {i.value ?? pdf.empty}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function historyLine(h: HistoryItem): string {
  if (h.type === "email") return w.history_email.replace("{kind}", admin.email_kinds[h.kind as keyof typeof admin.email_kinds] ?? h.kind);
  return auditLabel(h.action, h.detail);
}

function History({ items }: { items: HistoryItem[] }) {
  if (!items.length) return <p className="text-md text-muted">{w.history_empty}</p>;
  const STATUS_ICON = { sent: CircleCheckIcon, failed: CircleAlertIcon, skipped: CircleMinusIcon } as const;
  return (
    <ol className="flex flex-col">
      {items.map((h, i) => {
        const Icon = h.type === "email" ? (STATUS_ICON[h.status as keyof typeof STATUS_ICON] ?? MailIcon) : null;
        return (
          <li key={`${h.at}-${i}`} className="relative flex gap-3 pb-5 ps-1 last:pb-0">
            <span aria-hidden className="relative z-10 mt-1.5 size-2.5 shrink-0 rounded-full bg-selected ring-4 ring-surface" />
            {i < items.length - 1 && <span aria-hidden className="absolute start-[0.6rem] top-4 bottom-0 w-px bg-line" />}
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-md text-heading">{historyLine(h)}</p>
              {h.type === "email" && Icon && (
                <p className={cn("flex items-center gap-1.5 text-sm", h.status === "sent" ? "text-success" : h.status === "failed" ? "text-error" : "text-muted")}>
                  <Icon aria-hidden className="size-4" />
                  {admin.email_status[h.status as keyof typeof admin.email_status] ?? h.status}
                  {h.error && <span className="text-muted">· {h.error}</span>}
                </p>
              )}
              <p className="text-sm text-muted">
                {!h.actor || h.actor === "system" ? w.history_system : h.actor} · <time dateTime={h.at}>{formatDateTime(h.at)}</time>
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

async function Profile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const ctx = await requireStaff();
  const row: FullRow | null = await loadRow(ctx, id);
  if (!row) notFound();
  const manager = can(ctx.role, "manage");
  const [history, photos, phones, settings] = await Promise.all([
    manager ? loadHistory(ctx, id) : Promise.resolve(null),
    signedPhotos([row.photo_path]),
    officePhones(),
    ctx.supabase.from("settings").select("exam_venue, exam_time").eq("id", true).single(),
  ]);
  await ctx.supabase.rpc("log_event", { p_action: "view_application", p_application_id: id, p_detail: { reg_no: row.reg_no } });

  const dates = bnDates(row);
  const photo = row.photo_path ? (photos[row.photo_path] ?? null) : null;
  const contact = can(ctx.role, "contact");
  const resultOpen = Boolean(row.result_published_at) && ["passed", "failed", "admitted"].includes(row.status);
  const chips = [row.department, row.class_level, optionLabel("admission_type", row.admission_type), optionLabel("residency", row.residency)].filter(Boolean) as string[];

  const sections = form.sections.filter((s) => s.id !== "pledges");
  const examItems = [
    { label: w.exam_at, value: row.exam_at ? formatDateTime(row.exam_at) : null },
    { label: w.exam_venue, value: row.exam_venue },
    { label: w.exam_notified, value: row.exam_at ? (row.exam_notified_at ? `${w.notified_yes} (${formatDateTime(row.exam_notified_at)})` : w.notified_no) : null },
  ];
  const officeItems = [
    { label: office("marks_obtained"), value: row.marks_obtained === null ? null : pdf.result.marks_value.replace("{marks}", toBn(Number(row.marks_obtained))).replace("{total}", toBn(Number(row.total_marks ?? 100))) },
    { label: office("examiner_remark"), value: row.examiner_remark },
    { label: office("assigned_class_id"), value: row.assigned_class },
    { label: w.admission_deadline, value: dates.deadline },
    { label: w.result_published, value: dates.published },
    { label: w.examined_by, value: row.examined_by_name },
    { label: office("admission_no"), value: row.admission_no },
    { label: office("receipt_no"), value: row.receipt_no },
    ...(row.cancel_reason ? [{ label: w.cancel_reason_label, value: row.cancel_reason, wide: true }] : []),
  ];

  return (
    <>
      <Link href="/admin/applications" className="flex min-h-11 w-fit items-center gap-2 text-md font-semibold text-primary underline-offset-4 hover:underline">
        <ArrowLeftIcon aria-hidden className="size-4 rtl:rotate-180" />
        {w.back}
      </Link>

      <section aria-labelledby="student-name" className="flex flex-col gap-4 rounded-lg bg-surface p-5 ring-1 ring-line md:flex-row md:items-center">
        <Avatar url={photo} name={row.student_name} size="lg" />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 id="student-name" className="text-4xl font-bold text-heading">
              {row.student_name}
            </h1>
            <StatusBadge status={row.status as DisplayStatus} label={statusLabel(row.status)} />
          </div>
          <p className="text-md text-muted">
            {w.reg_no}:{" "}
            <span dir="ltr" className="font-semibold text-heading tabular-nums">
              {row.reg_no}
            </span>{" "}
            · {w.applied_on}: {dates.applied_on}
          </p>
          <ul className="flex flex-wrap gap-2">
            {chips.map((c) => (
              <li key={c} className="rounded-full bg-surface-muted px-3 py-1 text-sm font-medium text-heading">
                {c}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <aside className="order-first flex flex-col gap-4 lg:sticky lg:top-20 lg:order-none lg:col-start-2 lg:row-start-1">
          <Card title={w.next_title}>
            <NextAction
              id={row.id}
              regNo={row.reg_no}
              status={row.status}
              access={{ contact, manage: manager, results: can(ctx.role, "results"), cancelAdmitted: can(ctx.role, "cancel_admitted"), remove: can(ctx.role, "delete") }}
              enrol={canEnrol(row) ? { words: admin.enrol, hasEmail: !!row.email } : null}
              examHref={
                row.exam_at && ["exam_scheduled", "passed", "failed"].includes(row.status) && !row.result_published_at
                  ? { href: `/admin/exams?date=${examDay(row.exam_at)}`, label: admin.dashboard.today_link }
                  : null
              }
              schedule={{ venue: row.exam_venue ?? settings.data?.exam_venue ?? "", time: settings.data?.exam_time?.slice(0, 5) ?? "09:00", maxPerMinute: mailMaxPerMinute() }}
              words={w}
              scheduleWords={{ ...admin.schedule, cancel: admin.common.cancel, close: admin.common.close }}
              common={admin.common}
              field={fieldWords}
            />
          </Card>
          <Card title={w.documents_title}>
            <div className="flex flex-wrap gap-2">
              <PdfLink id={row.id} href={`/api/pdf/application/${row.access_token}`} kind="application" label={w.pdf_application} />
              {resultOpen && <PdfLink id={row.id} href={`/api/pdf/result/${row.access_token}`} kind="result" label={w.pdf_result} />}
              {contact && (
                <>
                  <EmailDialog
                    id={row.id}
                    email={row.email}
                    kinds={emailKindsFor(row)}
                    words={{ trigger: w.email_again, title: w.email_choose, to: w.email_to, send: w.email_send, cancel: admin.common.cancel, close: admin.common.close, kinds: admin.email_kinds }}
                  />
                  <WhatsAppButton
                    id={row.id}
                    number={row.whatsapp}
                    status={row.status}
                    vars={whatsappVars(row)}
                    words={whatsappWords()}
                    phones={phones}
                    label={w.whatsapp}
                    otherLabel={w.whatsapp_other}
                  />
                </>
              )}
            </div>
          </Card>
          <Card title={w.note_title}>
            <NoteForm id={row.id} note={row.staff_note} canEdit={contact} words={w} common={admin.common} field={fieldWords} />
          </Card>
        </aside>

        <div className="flex min-w-0 flex-col gap-4 lg:col-start-1 lg:row-start-1">
          {sections.map((s) => (
            <Card key={s.id} title={s.title}>
              <Pairs
                items={s.fields
                  .filter((f) => f.type !== "photo" && f.label)
                  .map((f) => ({
                    label: f.label ?? "",
                    value: answerOf(f, row, dates),
                    latin: f.type === "email",
                    wide: f.column === "perm_address" || f.column === "pres_address",
                  }))}
              />
            </Card>
          ))}
          <Card title={w.exam_title}>
            <Pairs items={examItems} />
          </Card>
          <Card title={pdf.application.office_title}>
            <Pairs items={officeItems} />
          </Card>
          {history && (
            <Card title={w.history_title}>
              <History items={history} />
            </Card>
          )}
        </div>
      </div>
    </>
  );
}

function ProfileSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-11 w-40" />
      <Skeleton className="h-36" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Skeleton className="h-[40rem]" />
        <Skeleton className="h-96" />
      </div>
    </div>
  );
}

export default function ApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <Profile params={params} />
    </Suspense>
  );
}
