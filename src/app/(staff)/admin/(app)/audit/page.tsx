// /admin/audit (super admin; docs/02 → "Other admin screens"): date, person, the action in
// Bengali, the application (if any) and the details; filters by person, action and dates; 50 a
// page from the database. Read-only: the log is add-only (docs/05) and nothing here deletes or
// edits. Opening it is itself recorded ("view_audit").
import { ChevronLeftIcon, ChevronRightIcon, InfoIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { NoPermission } from "@/components/admin/no-permission";
import { buttonVariants } from "@/components/ui/button-variants";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { auditDetail, auditLabel } from "@/lib/admin/audit-label";
import { requireStaff } from "@/lib/admin/guard";
import { can } from "@/lib/admin/permissions";
import { loadAudit, type AuditRow } from "@/lib/admin/results-data";
import { formatDateTime, toBn, toEn } from "@/lib/bn";
import { admin } from "@/lib/content";

export const metadata = { title: admin.audit.title };

type Search = Promise<Record<string, string | string[] | undefined>>;
const SIZE = 50;
const ACTIONS = Object.keys(admin.audit_actions);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const w = admin.audit;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
type Filter = { actor?: string; action?: string; from?: string; to?: string; page?: number };

function href(f: Filter) {
  const q = new URLSearchParams();
  for (const k of ["actor", "action", "from", "to"] as const) if (f[k]) q.set(k, f[k]!);
  if (f.page && f.page > 1) q.set("page", String(f.page));
  const s = q.toString();
  return s ? `/admin/audit?${s}` : "/admin/audit";
}

async function Audit({ searchParams }: { searchParams: Search }) {
  const ctx = await requireStaff();
  if (!can(ctx.role, "audit")) return <NoPermission />;
  const sp = await searchParams;
  const f: Filter = {
    actor: UUID.test(one(sp.actor) ?? "") ? one(sp.actor) : undefined,
    action: ACTIONS.includes(one(sp.action) ?? "") ? one(sp.action) : undefined,
    from: DATE.test(one(sp.from) ?? "") ? one(sp.from) : undefined,
    to: DATE.test(one(sp.to) ?? "") ? one(sp.to) : undefined,
    page: Math.max(1, Math.min(10000, Number(toEn(one(sp.page) ?? "1")) || 1)),
  };
  const page = await loadAudit(ctx, {
    ...(f.actor && { actor: f.actor }),
    ...(f.action && { action: f.action }),
    ...(f.from && { from: f.from }),
    ...(f.to && { to: f.to }),
    page: f.page!,
    size: SIZE,
  });
  if (!page) throw new Error("audit log unavailable");
  await ctx.supabase.rpc("log_event", { p_action: "view_audit", p_detail: { shown: page.rows.length, total: page.total } });

  const filtered = Boolean(f.actor || f.action || f.from || f.to);
  const pages = Math.max(1, Math.ceil(page.total / SIZE));
  const person = (r: AuditRow) => (r.actor_name === "system" ? w.system : r.actor_name);
  const app = (r: AuditRow) =>
    r.application_id && r.reg_no ? (
      <Link href={`/admin/applications/${r.application_id}`} dir="ltr" className="font-semibold text-primary underline-offset-4 hover:underline tabular-nums">
        {r.reg_no}
      </Link>
    ) : r.reg_no ? (
      <span className="text-muted">
        {w.deleted_application} · <span dir="ltr" className="tabular-nums">{r.reg_no}</span>
      </span>
    ) : null;

  return (
    <>
      <h1 className="sr-only">{w.title}</h1>
      <p className="flex items-start gap-2 text-md text-body">
        <InfoIcon aria-hidden className="mt-0.5 size-5 shrink-0 text-info" />
        {w.read_only}
      </p>
      <form action="/admin/audit" method="get" className="grid gap-3 rounded-lg bg-surface p-4 ring-1 ring-line md:grid-cols-2 xl:grid-cols-[1fr_1fr_auto_auto_auto] xl:items-end">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-heading">{w.filter_person}</span>
          <NativeSelect name="actor" defaultValue={f.actor ?? ""}>
            <option value="">{w.any}</option>
            {page.actors.map((a) => (
              <option key={a.user_id} value={a.user_id}>{a.name}</option>
            ))}
          </NativeSelect>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-heading">{w.filter_action}</span>
          <NativeSelect name="action" defaultValue={f.action ?? ""}>
            <option value="">{w.any}</option>
            {ACTIONS.map((a) => (
              <option key={a} value={a}>{auditLabel(a, null).replace(/:.*$/, "")}</option>
            ))}
          </NativeSelect>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-heading">{w.filter_from}</span>
          <Input type="date" name="from" defaultValue={f.from ?? ""} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-heading">{w.filter_to}</span>
          <Input type="date" name="to" defaultValue={f.to ?? ""} />
        </label>
        <div className="flex flex-wrap gap-2 md:col-span-2 xl:col-span-1">
          <button type="submit" className={buttonVariants({ variant: "primary" })}>{w.apply}</button>
          {filtered && (
            <Link href="/admin/audit" className={buttonVariants({ variant: "ghost" })}>{w.clear}</Link>
          )}
        </div>
      </form>

      {!page.rows.length ? (
        <p className="rounded-lg bg-surface p-8 text-center text-md text-muted ring-1 ring-line">{filtered ? w.no_match : w.empty}</p>
      ) : (
        <>
          <ul className="flex flex-col gap-3 md:hidden">
            {page.rows.map((r) => (
              <li key={r.id} className="flex flex-col gap-1.5 rounded-lg bg-surface p-4 ring-1 ring-line">
                <p className="font-semibold text-heading">{auditLabel(r.action, r.detail)}</p>
                <p className="text-sm text-muted">
                  {person(r)} · <time dateTime={r.at}>{formatDateTime(r.at)}</time>
                </p>
                {app(r)}
                {auditDetail(r.action, r.detail) && <p className="text-sm break-words text-body">{auditDetail(r.action, r.detail)}</p>}
              </li>
            ))}
          </ul>
          <div className="hidden overflow-x-auto rounded-lg bg-surface ring-1 ring-line md:block">
            <table className="w-full text-md">
              <thead className="bg-surface-muted text-sm font-semibold text-heading">
                <tr>
                  {[w.columns.at, w.columns.person, w.columns.action, w.columns.application, w.columns.detail].map((h) => (
                    <th key={h} scope="col" className="px-3 py-3 text-start whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {page.rows.map((r) => (
                  <tr key={r.id} className="border-t border-line align-top">
                    <td className="px-3 py-3 text-sm whitespace-nowrap text-body">
                      <time dateTime={r.at}>{formatDateTime(r.at)}</time>
                    </td>
                    <td className="px-3 py-3 text-body">{person(r)}</td>
                    <td className="px-3 py-3 text-heading">{auditLabel(r.action, r.detail)}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{app(r)}</td>
                    <td className="max-w-80 px-3 py-3 text-sm break-words text-muted">{auditDetail(r.action, r.detail)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <p className="text-md text-muted">
              {admin.applications.count_line
                .replace("{total}", toBn(page.total))
                .replace("{from}", toBn((f.page! - 1) * SIZE + 1))
                .replace("{to}", toBn(Math.min(page.total, f.page! * SIZE)))}
            </p>
            {pages > 1 && (
              <nav aria-label={admin.applications.pagination} className="flex items-center gap-2">
                {f.page! > 1 && (
                  <Link href={href({ ...f, page: f.page! - 1 })} rel="prev" className={buttonVariants({ variant: "outline", size: "sm" })}>
                    <ChevronLeftIcon aria-hidden />
                    {admin.applications.prev}
                  </Link>
                )}
                <span className="px-2 text-md tabular-nums">
                  {admin.applications.page_of.replace("{page}", toBn(f.page!)).replace("{pages}", toBn(pages))}
                </span>
                {f.page! < pages && (
                  <Link href={href({ ...f, page: f.page! + 1 })} rel="next" className={buttonVariants({ variant: "outline", size: "sm" })}>
                    {admin.applications.next}
                    <ChevronRightIcon aria-hidden />
                  </Link>
                )}
              </nav>
            )}
          </div>
        </>
      )}
    </>
  );
}

function AuditSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-28" />
      <Skeleton className="h-96" />
    </div>
  );
}

export default function AuditPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<AuditSkeleton />}>
      <Audit searchParams={searchParams} />
    </Suspense>
  );
}
