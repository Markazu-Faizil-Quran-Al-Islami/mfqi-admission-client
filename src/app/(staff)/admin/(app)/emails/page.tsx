// /admin/emails (managers; docs/02 → "Other admin screens"): every email attempt with the date,
// recipient, type, status (icon and word), error, who sent it and a link to the application;
// filters by type and status; "আবার পাঠান" on a failed row. Paginated in the database.
import { ChevronLeftIcon, ChevronRightIcon, CircleAlertIcon, CircleCheckIcon, CircleMinusIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { ResendButton } from "@/components/admin/applications/resend-button";
import { NoPermission } from "@/components/admin/no-permission";
import { buttonVariants } from "@/components/ui/button-variants";
import { NativeSelect } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { requireStaff } from "@/lib/admin/guard";
import { can } from "@/lib/admin/permissions";
import { formatDateTime, toBn, toEn } from "@/lib/bn";
import { admin } from "@/lib/content";
import { cn } from "@/lib/utils";

export const metadata = { title: admin.emails.title };

type Search = Promise<Record<string, string | string[] | undefined>>;
type Row = {
  id: number;
  at: string;
  to_email: string;
  kind: string;
  status: "sent" | "failed" | "skipped";
  error: string | null;
  application_id: string | null;
  reg_no: string | null;
  sent_by: string | null;
};

const KINDS = Object.keys(admin.email_kinds);
const STATUSES = ["sent", "failed", "skipped"] as const;
const SIZE = 50;
const LOOK = {
  sent: { icon: CircleCheckIcon, className: "bg-success-bg text-success" },
  failed: { icon: CircleAlertIcon, className: "bg-error-bg text-error" },
  skipped: { icon: CircleMinusIcon, className: "bg-surface-muted text-muted" },
} as const;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

function href(p: { kind?: string; status?: string; page?: number }) {
  const q = new URLSearchParams();
  if (p.kind) q.set("kind", p.kind);
  if (p.status) q.set("status", p.status);
  if (p.page && p.page > 1) q.set("page", String(p.page));
  const s = q.toString();
  return s ? `/admin/emails?${s}` : "/admin/emails";
}

function StatusChip({ status }: { status: Row["status"] }) {
  const { icon: Icon, className } = LOOK[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-semibold whitespace-nowrap", className)}>
      <Icon aria-hidden className="size-4" />
      {admin.email_status[status]}
    </span>
  );
}

async function Emails({ searchParams }: { searchParams: Search }) {
  const ctx = await requireStaff();
  if (!can(ctx.role, "email_log")) return <NoPermission />;
  const sp = await searchParams;
  const kind = KINDS.includes(one(sp.kind) ?? "") ? one(sp.kind) : undefined;
  const status = (STATUSES as readonly string[]).includes(one(sp.status) ?? "") ? one(sp.status) : undefined;
  const pageNo = Math.max(1, Math.min(10000, Number(toEn(one(sp.page) ?? "1")) || 1));
  const { data, error } = await ctx.supabase.rpc("admin_email_log", { p: { ...(kind && { kind }), ...(status && { status }), page: pageNo, size: SIZE } });
  if (error) throw new Error("email log unavailable");
  const { total, rows } = data as unknown as { total: number; rows: Row[] };
  await ctx.supabase.rpc("log_event", { p_action: "view_list", p_detail: { list: "emails", shown: rows.length, total } });
  const w = admin.emails;
  const pages = Math.max(1, Math.ceil(total / SIZE));
  const filtered = Boolean(kind || status);
  const canResend = can(ctx.role, "contact");

  const appLink = (r: Row) =>
    r.application_id && r.reg_no ? (
      <Link href={`/admin/applications/${r.application_id}`} dir="ltr" className="font-semibold text-primary underline-offset-4 hover:underline tabular-nums">
        {r.reg_no}
      </Link>
    ) : (
      <span className="text-muted">{w.deleted_application}</span>
    );
  const resend = (r: Row) =>
    canResend && r.status === "failed" && r.application_id && r.reg_no ? (
      <ResendButton applicationId={r.application_id} kind={r.kind} label={w.resend} ariaLabel={w.resend_label.replace("{reg_no}", r.reg_no)} />
    ) : null;

  return (
    <>
      <h1 className="sr-only">{w.title}</h1>
      <form action="/admin/emails" method="get" className="flex flex-col gap-3 rounded-lg bg-surface p-4 ring-1 ring-line md:flex-row md:items-end">
        <label className="flex flex-1 flex-col gap-1.5">
          <span className="text-sm font-medium text-heading">{w.filter_kind}</span>
          <NativeSelect name="kind" defaultValue={kind ?? ""}>
            <option value="">{w.any}</option>
            {KINDS.map((k) => (
              <option key={k} value={k}>
                {admin.email_kinds[k as keyof typeof admin.email_kinds]}
              </option>
            ))}
          </NativeSelect>
        </label>
        <label className="flex flex-1 flex-col gap-1.5">
          <span className="text-sm font-medium text-heading">{w.filter_status}</span>
          <NativeSelect name="status" defaultValue={status ?? ""}>
            <option value="">{w.any}</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {admin.email_status[s]}
              </option>
            ))}
          </NativeSelect>
        </label>
        <button type="submit" className={buttonVariants({ variant: "primary" })}>
          {w.apply}
        </button>
      </form>

      {!rows.length ? (
        <p className="rounded-lg bg-surface p-8 text-center text-md text-muted ring-1 ring-line">{filtered ? w.no_match : w.empty}</p>
      ) : (
        <>
          <ul className="flex flex-col gap-3 md:hidden">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-col gap-2 rounded-lg bg-surface p-4 ring-1 ring-line">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold text-heading">{admin.email_kinds[r.kind as keyof typeof admin.email_kinds] ?? r.kind}</p>
                  <StatusChip status={r.status} />
                </div>
                <p dir="ltr" className="truncate text-start text-sm text-body">{r.to_email}</p>
                <p className="text-sm text-muted">
                  <time dateTime={r.at}>{formatDateTime(r.at)}</time> · {r.sent_by ?? w.by_system}
                </p>
                {r.error && <p className="text-sm break-words text-error">{r.error}</p>}
                <div className="flex flex-wrap items-center gap-3">
                  {appLink(r)}
                  {resend(r)}
                </div>
              </li>
            ))}
          </ul>
          <div className="hidden overflow-x-auto rounded-lg bg-surface ring-1 ring-line md:block">
            <table className="w-full text-md">
              <thead className="bg-surface-muted text-sm font-semibold text-heading">
                <tr>
                  {[w.columns.at, w.columns.to, w.columns.kind, w.columns.status, w.columns.error, w.columns.by, w.columns.application].map((h) => (
                    <th key={h} scope="col" className="px-3 py-3 text-start whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t border-line align-top">
                    <td className="px-3 py-3 text-sm whitespace-nowrap text-body">
                      <time dateTime={r.at}>{formatDateTime(r.at)}</time>
                    </td>
                    <td dir="ltr" className="max-w-56 truncate px-3 py-3 text-start text-sm text-body">{r.to_email}</td>
                    <td className="px-3 py-3 text-body">{admin.email_kinds[r.kind as keyof typeof admin.email_kinds] ?? r.kind}</td>
                    <td className="px-3 py-3">
                      <StatusChip status={r.status} />
                    </td>
                    <td className="max-w-64 px-3 py-3 text-sm break-words text-muted">{r.error ?? ""}</td>
                    <td className="px-3 py-3 text-body">{r.sent_by ?? w.by_system}</td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {appLink(r)}
                        {resend(r)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <p className="text-md text-muted">
              {admin.applications.count_line
                .replace("{total}", toBn(total))
                .replace("{from}", toBn((pageNo - 1) * SIZE + 1))
                .replace("{to}", toBn(Math.min(total, pageNo * SIZE)))}
            </p>
            {pages > 1 && (
              <nav aria-label={admin.applications.pagination} className="flex items-center gap-2">
                {pageNo > 1 && (
                  <Link href={href({ kind, status, page: pageNo - 1 })} rel="prev" className={buttonVariants({ variant: "outline", size: "sm" })}>
                    <ChevronLeftIcon aria-hidden />
                    {admin.applications.prev}
                  </Link>
                )}
                <span className="px-2 text-md tabular-nums">
                  {admin.applications.page_of.replace("{page}", toBn(pageNo)).replace("{pages}", toBn(pages))}
                </span>
                {pageNo < pages && (
                  <Link href={href({ kind, status, page: pageNo + 1 })} rel="next" className={buttonVariants({ variant: "outline", size: "sm" })}>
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

export default function EmailsPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <Emails searchParams={searchParams} />
    </Suspense>
  );
}
