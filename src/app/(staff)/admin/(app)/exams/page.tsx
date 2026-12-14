// /admin/exams (docs/02 → "Exam day"): pick an exam date (today's, or the newest, by default);
// one card per applicant of that date with present/absent and the result entry, each saving on its
// own. Examiners and managers enter results; managers also publish the date's results and mark
// everyone still waiting absent, both in batches with the emails. A view is written to the audit
// log (the count only).
import { CalendarDaysIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { NoPermission } from "@/components/admin/no-permission";
import { ExamBulkDialog } from "@/components/admin/exams/bulk-dialog";
import { ExamRow, type ExamRowData } from "@/components/admin/exams/exam-row";
import { buttonVariants } from "@/components/ui/button-variants";
import { NativeSelect } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import type { DisplayStatus } from "@/components/ui/status-badge";
import { loadRows } from "@/lib/admin/applications";
import { fieldWords } from "@/lib/admin/field-words";
import { requireStaff } from "@/lib/admin/guard";
import { can } from "@/lib/admin/permissions";
import { dhakaDate, loadClasses, loadExamDates } from "@/lib/admin/results-data";
import { formatDate, toBn } from "@/lib/bn";
import { admin, messages } from "@/lib/content";
import { mailMaxPerMinute } from "@/lib/mail/transport";

export const metadata = { title: admin.exams.title };

type Search = Promise<Record<string, string | string[] | undefined>>;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

async function Exams({ searchParams }: { searchParams: Search }) {
  const ctx = await requireStaff();
  if (!can(ctx.role, "results")) return <NoPermission />;
  const w = admin.exams;
  const sp = await searchParams;
  const asked = typeof sp.date === "string" && DATE.test(sp.date) ? sp.date : undefined;

  const [dates, classes, settings] = await Promise.all([
    loadExamDates(ctx),
    loadClasses(ctx),
    ctx.supabase.from("settings").select("total_marks, admission_deadline_days").eq("id", true).single(),
  ]);
  if (!dates) throw new Error("exam dates unavailable");

  if (!dates.length) {
    return (
      <>
        <h1 className="sr-only">{w.title}</h1>
        <div className="flex flex-col items-center gap-4 rounded-lg bg-surface p-8 text-center ring-1 ring-line">
          <CalendarDaysIcon aria-hidden className="size-10 text-muted" />
          <p className="max-w-prose text-md text-body">{w.no_dates}</p>
          {can(ctx.role, "manage") && (
            <Link href="/admin/applications?status=pending" className={buttonVariants({ variant: "outline" })}>
              {w.no_dates_link}
            </Link>
          )}
        </div>
      </>
    );
  }

  const today = dhakaDate();
  const date = asked && dates.some((d) => d.date === asked) ? asked : (dates.find((d) => d.date === today)?.date ?? dates[0].date);
  const day = dates.find((d) => d.date === date)!;
  const found = await loadRows(ctx, { exam_date: date });
  if (!found) throw new Error("exam rows unavailable");
  const rows = [...found].sort((a, b) => a.reg_no.localeCompare(b.reg_no));
  await ctx.supabase.rpc("log_event", { p_action: "view_list", p_detail: { list: "exams", date, shown: rows.length, total: rows.length } });

  const total = Number(settings.data?.total_marks ?? 100);
  const deadline = dhakaDate(settings.data?.admission_deadline_days ?? 7);
  const data: ExamRowData[] = rows.map((r) => {
    const own = classes.filter((c) => c.department_id === r.department_id);
    return {
      id: r.id,
      name: r.student_name,
      reg_no: r.reg_no,
      status: r.status as DisplayStatus,
      status_label: messages.status_labels[r.status as keyof typeof messages.status_labels] ?? r.status,
      published: !!r.result_published_at,
      marks: r.marks_obtained,
      total: r.total_marks,
      assigned_class_id: r.assigned_class_id,
      deadline: r.admission_deadline,
      remark: r.examiner_remark,
      classes: own.map(({ id, name }) => ({ id, name })),
      defaults: { total, deadline, class_id: r.class_level_id ?? own[0]?.id ?? null },
    };
  });
  const manage = can(ctx.role, "manage");
  const batchWords = { ...admin.schedule, retry: admin.schedule.retry };

  return (
    <>
      <h1 className="sr-only">{w.title}</h1>
      <div className="flex flex-col gap-4 rounded-lg bg-surface p-4 ring-1 ring-line md:p-5">
        <form action="/admin/exams" method="get" className="flex flex-col gap-3 md:flex-row md:items-end">
          <label className="flex flex-col gap-1.5 md:w-80">
            <span className="text-sm font-medium text-heading">{w.date_label}</span>
            <NativeSelect name="date" defaultValue={date}>
              {dates.map((d) => (
                <option key={d.date} value={d.date}>
                  {w.date_option.replace("{date}", formatDate(d.date)).replace("{total}", toBn(d.total))}
                </option>
              ))}
            </NativeSelect>
          </label>
          <button type="submit" className={buttonVariants({ variant: "outline" })}>
            {w.date_apply}
          </button>
        </form>
        <p className="text-md text-body">
          {w.counts
            .replace("{total}", toBn(day.total))
            .replace("{waiting}", toBn(day.waiting))
            .replace("{done}", toBn(day.done))
            .replace("{published}", toBn(day.published))}
        </p>
        {manage && (
          <div className="flex flex-wrap gap-3">
            <ExamBulkDialog kind="publish" date={date} maxPerMinute={mailMaxPerMinute()} words={w} batchWords={batchWords} common={admin.common} />
            <ExamBulkDialog kind="absent" date={date} maxPerMinute={mailMaxPerMinute()} words={w} batchWords={batchWords} common={admin.common} />
          </div>
        )}
      </div>

      {!data.length ? (
        <p className="rounded-lg bg-surface p-8 text-center text-md text-muted ring-1 ring-line">{w.empty}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.map((r) => (
            <ExamRow key={r.id} row={r} words={w} common={admin.common} field={fieldWords} minDeadline={dhakaDate()} />
          ))}
        </ul>
      )}
    </>
  );
}

function ExamsSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-36" />
      <Skeleton className="h-48" />
      <Skeleton className="h-48" />
    </div>
  );
}

export default function ExamsPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<ExamsSkeleton />}>
      <Exams searchParams={searchParams} />
    </Suspense>
  );
}
