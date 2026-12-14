// /admin, the dashboard (docs/02 → "Dashboard", owner's layout of 2026-12-13): the session
// filter; the cards row (the total and one per active department); the per-department breakdown
// with percentages; the status overview (dot, label, count, percentage); the nine tiles; the five
// charts with table views (one client island, loaded with next/dynamic); today's exams and, for
// the super admin, the recent activity; then the latest applications. Every number comes from
// admin_dashboard (RLS decides), for the chosen session.
import { BookOpenIcon, CalendarCheckIcon, HistoryIcon, LayersIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { ChartsIsland } from "@/components/admin/dashboard/charts-island";
import type { ChartData } from "@/components/admin/dashboard/charts";
import { buttonVariants } from "@/components/ui/button-variants";
import { NativeSelect } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge, type DisplayStatus } from "@/components/ui/status-badge";
import { auditLabel } from "@/lib/admin/audit-label";
import { requireStaff } from "@/lib/admin/guard";
import { can } from "@/lib/admin/permissions";
import { loadDashboard, type Dashboard } from "@/lib/admin/results-data";
import { departmentLine } from "@/lib/application-data";
import { formatDate, formatDateTime, toBn } from "@/lib/bn";
import { admin, messages } from "@/lib/content";

export const metadata = { title: admin.dashboard.title };

type Search = Promise<Record<string, string | string[] | undefined>>;
const w = admin.dashboard;

/** DESIGN.md §10's order and colours (a dot never stands alone: the label and number are there). */
const STATUSES = [
  ["absent", "bg-series-absent"],
  ["passed", "bg-series-passed"],
  ["exam_scheduled", "bg-series-exam-scheduled"],
  ["failed", "bg-series-failed"],
  ["admitted", "bg-series-admitted"],
  ["pending", "bg-series-pending"],
  ["cancelled", "bg-series-cancelled"],
] as const;

const statusLabel = (s: string) => messages.status_labels[s as keyof typeof messages.status_labels] ?? s;
const pct = (n: number, of: number) => (of ? Math.round((n / of) * 100) : 0);
const weekLabel = new Intl.DateTimeFormat("bn-BD", { day: "numeric", month: "short", timeZone: "Asia/Dhaka" });

function DepartmentCard({ icon: Icon, count, name, href }: { icon: typeof LayersIcon; count: number; name: string; href: string }) {
  return (
    <div className="flex flex-col gap-3 rounded-lg bg-surface p-5 ring-1 ring-line">
      <Icon aria-hidden className="size-6 text-primary" strokeWidth={1.75} />
      <p className="text-7xl font-bold text-heading tabular-nums">{toBn(count)}</p>
      <p className="text-md font-medium text-body">{name}</p>
      <Link href={href} className="mt-auto inline-flex min-h-11 items-center text-md font-semibold text-primary underline underline-offset-4">
        {w.view_list}
      </Link>
    </div>
  );
}

function Panel({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`flex min-w-0 flex-col gap-4 rounded-lg bg-surface p-4 ring-1 ring-line md:p-5 ${className ?? ""}`}>
      <h2 className="text-lg font-semibold text-heading">{title}</h2>
      {children}
    </section>
  );
}

function Breakdown({ d }: { d: Dashboard }) {
  const rows = d.departments.filter((x) => x.is_active || x.total > 0);
  return (
    <Panel title={w.breakdown_title}>
      <ul className="flex flex-col gap-4">
        {rows.map((x) => {
          const p = pct(x.total, d.tiles.total);
          return (
            <li key={x.id} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-3 text-md">
                <span className="font-medium text-heading">{x.name}</span>
                <span className="text-sm whitespace-nowrap text-body tabular-nums">
                  {w.breakdown_line.replace("{count}", toBn(x.total)).replace("{percent}", toBn(p))}
                </span>
              </div>
              <div aria-hidden className="h-2.5 overflow-hidden rounded-full bg-surface-muted">
                <div className="h-full rounded-full bg-series-total" style={{ width: `${p}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

function StatusOverview({ d }: { d: Dashboard }) {
  return (
    <Panel title={w.status_title}>
      <ul className="flex flex-col divide-y divide-line">
        {STATUSES.map(([s, dot]) => {
          const n = d.by_status[s] ?? 0;
          return (
            <li key={s} className="flex items-center gap-3 py-2.5 text-md">
              <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${dot}`} />
              <span className="flex-1 text-heading">{statusLabel(s)}</span>
              <span className="font-semibold text-heading tabular-nums">{toBn(n)}</span>
              <span className="w-12 text-end text-sm text-muted tabular-nums">{toBn(pct(n, d.tiles.total))}%</span>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

function Tiles({ d }: { d: Dashboard }) {
  const t = d.tiles;
  const diff = t.this_week - t.last_week;
  const weekNote = diff > 0 ? w.week_more.replace("{count}", toBn(diff)) : diff < 0 ? w.week_less.replace("{count}", toBn(-diff)) : w.week_same;
  const keys = ["total", "this_week", "last_week", "pending", "examined", "passed", "failed", "absent", "admitted"] as const;
  return (
    <section aria-labelledby="tiles-title" className="flex flex-col gap-3">
      <h2 id="tiles-title" className="sr-only">{w.tiles_title}</h2>
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {keys.map((k) => (
          <div key={k} className="flex flex-col gap-1 rounded-lg bg-surface p-4 ring-1 ring-line">
            <dt className="text-sm text-body">{w.tiles[k]}</dt>
            <dd className="text-5xl font-bold text-heading tabular-nums">{toBn(t[k])}</dd>
            {k === "this_week" && <dd className="text-sm text-muted">{weekNote}</dd>}
          </div>
        ))}
      </dl>
    </section>
  );
}

function chartData(d: Dashboard): ChartData {
  return {
    weekly: d.weekly.map((x) => ({ week: x.week, label: weekLabel.format(new Date(x.week)), full: formatDate(x.week), count: x.count })),
    departments: d.departments.filter((x) => x.is_active || x.total > 0).map(({ name, examined, passed, failed, absent }) => ({ name, examined, passed, failed, absent })),
    statuses: Object.entries(d.by_status).map(([key, count]) => ({ key, label: statusLabel(key), count })),
    divisions: d.divisions,
    funnel: (["applied", "scheduled", "examined", "passed", "admitted"] as const).map((k) => ({ key: k, label: w.funnel[k], count: d.funnel[k] })),
  };
}

function TodayExams({ d }: { d: Dashboard }) {
  const { total, waiting } = d.today_exams;
  return (
    <Panel title={w.today_title}>
      <div className="flex items-start gap-3">
        <CalendarCheckIcon aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
        <p className="text-md text-body">{total ? w.today_line.replace("{total}", toBn(total)).replace("{waiting}", toBn(waiting)) : w.today_none}</p>
      </div>
      {total > 0 && (
        <Link href={`/admin/exams?date=${d.today}`} className={`${buttonVariants({ variant: "outline", size: "sm" })} self-start`}>
          {w.today_link}
        </Link>
      )}
    </Panel>
  );
}

function Activity({ d }: { d: Dashboard }) {
  return (
    <Panel title={w.activity_title}>
      {!d.activity.length ? (
        <p className="text-md text-muted">{w.activity_empty}</p>
      ) : (
        <ol className="flex flex-col divide-y divide-line">
          {d.activity.map((a, i) => (
            <li key={i} className="flex flex-col gap-0.5 py-2.5">
              <p className="text-md text-heading">
                {auditLabel(a.action, a.detail)}
                {a.reg_no && (
                  <>
                    {" · "}
                    {a.application_id ? (
                      <Link href={`/admin/applications/${a.application_id}`} dir="ltr" className="font-semibold text-primary underline-offset-4 hover:underline tabular-nums">
                        {a.reg_no}
                      </Link>
                    ) : (
                      <span dir="ltr" className="tabular-nums">{a.reg_no}</span>
                    )}
                  </>
                )}
              </p>
              <p className="text-sm text-muted">
                {a.actor_name === "system" ? admin.audit.system : a.actor_name} · <time dateTime={a.at}>{formatDateTime(a.at)}</time>
              </p>
            </li>
          ))}
        </ol>
      )}
      <Link href="/admin/audit" className="inline-flex min-h-11 items-center gap-2 self-start text-md font-semibold text-primary underline underline-offset-4">
        <HistoryIcon aria-hidden className="size-4" />
        {w.activity_all}
      </Link>
    </Panel>
  );
}

function Recent({ d }: { d: Dashboard }) {
  const cols = admin.applications.columns;
  return (
    <Panel title={w.recent_title}>
      {!d.recent.length ? (
        <p className="text-md text-muted">{w.empty}</p>
      ) : (
        <>
          <ul className="flex flex-col divide-y divide-line md:hidden">
            {d.recent.map((r) => (
              <li key={r.id} className="flex flex-col gap-1.5 py-3">
                <Link href={`/admin/applications/${r.id}`} className="font-semibold text-heading underline-offset-4 hover:underline">{r.student_name}</Link>
                <StatusBadge status={r.status as DisplayStatus} label={statusLabel(r.status)} className="self-start" />
                <p className="text-sm text-body">{departmentLine(r)}</p>
                <p className="text-sm text-muted"><span dir="ltr" className="tabular-nums">{r.reg_no}</span> · {formatDate(r.created_at)}</p>
              </li>
            ))}
          </ul>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-md">
              <thead className="text-sm font-semibold text-heading">
                <tr className="border-b border-line">
                  {[cols.reg_no, cols.student, cols.department, cols.applied, cols.status].map((h) => (
                    <th key={h} scope="col" className="px-2 py-2.5 text-start whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {d.recent.map((r) => (
                  <tr key={r.id} className="border-b border-line last:border-0">
                    <td dir="ltr" className="px-2 py-2.5 text-start whitespace-nowrap text-body tabular-nums">{r.reg_no}</td>
                    <td className="px-2 py-2.5">
                      <Link href={`/admin/applications/${r.id}`} className="font-semibold text-heading underline-offset-4 hover:underline">{r.student_name}</Link>
                    </td>
                    <td className="px-2 py-2.5 text-body">{departmentLine(r)}</td>
                    <td className="px-2 py-2.5 whitespace-nowrap text-body">{formatDate(r.created_at)}</td>
                    <td className="px-2 py-2.5"><StatusBadge status={r.status as DisplayStatus} label={statusLabel(r.status)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Panel>
  );
}

async function DashboardBody({ searchParams }: { searchParams: Search }) {
  const ctx = await requireStaff();
  const sp = await searchParams;
  const asked = typeof sp.session === "string" ? sp.session.slice(0, 40) : undefined;
  const d = await loadDashboard(ctx, asked);
  if (!d) throw new Error("dashboard unavailable");
  const departments = d.departments.filter((x) => x.is_active);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="sr-only">{w.title}</h1>
      {d.sessions.length > 1 && (
        <form action="/admin" method="get" className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-heading">{w.session}</span>
            <NativeSelect name="session" defaultValue={d.session} className="min-w-48">
              {d.sessions.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </NativeSelect>
          </label>
          <button type="submit" className={buttonVariants({ variant: "outline" })}>{w.session_apply}</button>
        </form>
      )}

      {d.tiles.total === 0 && <p className="text-md text-muted">{w.empty}</p>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <DepartmentCard icon={LayersIcon} count={d.tiles.total} name={w.total} href="/admin/applications" />
        {departments.map((x) => (
          <DepartmentCard key={x.id} icon={BookOpenIcon} count={x.total} name={x.name} href={`/admin/applications?department=${x.id}`} />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Breakdown d={d} />
        <StatusOverview d={d} />
      </div>

      <Tiles d={d} />

      <ChartsIsland data={chartData(d)} words={{ ...w, empty: w.empty }} label={w.charts_title} />

      <div className="grid gap-4 lg:grid-cols-2">
        <TodayExams d={d} />
        {can(ctx.role, "audit") && <Activity d={d} />}
      </div>

      <Recent d={d} />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-44" />)}</div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
      </div>
    </div>
  );
}

export default function DashboardPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardBody searchParams={searchParams} />
    </Suspense>
  );
}
