// /admin/applications (docs/02 → "Applications list"): status tabs with counts, search and
// filters in the URL, the rows (paginated in the database, docs/00 §2), multi-select with the
// bulk actions, the WhatsApp and email buttons. Every staff role sees the list; who may act is
// decided per action (docs/01 → "Roles"). A view is written to the audit log (the count only).
import { Suspense } from "react";

import { ApplicationsTable, type TableRow } from "@/components/admin/applications/applications-table";
import { FilterForm, Pager, StatusTabs, type ClassGroup } from "@/components/admin/applications/list-controls";
import { Skeleton } from "@/components/ui/skeleton";
import type { DisplayStatus } from "@/components/ui/status-badge";
import { loadList, signedPhotos } from "@/lib/admin/applications";
import { emailKindsFor } from "@/lib/admin/email-kinds";
import { fieldWords } from "@/lib/admin/field-words";
import { requireStaff } from "@/lib/admin/guard";
import { filterArg, hasFilters, listHref, matchOf, parseFilter } from "@/lib/admin/list-filter";
import { can } from "@/lib/admin/permissions";
import { whatsappVars, whatsappWords } from "@/lib/admin/whatsapp-data";
import { departmentLine, showPhone } from "@/lib/application-data";
import { formatDate } from "@/lib/bn";
import { admin, form, messages } from "@/lib/content";
import { mailMaxPerMinute } from "@/lib/mail/transport";
import { officePhones } from "@/lib/pdf/response";

export const metadata = { title: admin.applications.title };

type Search = Promise<Record<string, string | string[] | undefined>>;

const optionsOf = (column: string) =>
  (form.sections[0].fields.find((x) => x.column === column)?.options ?? []).flatMap((o) => (typeof o === "string" ? [] : [{ value: o.value, label: o.label }]));

async function Applications({ searchParams }: { searchParams: Search }) {
  const ctx = await requireStaff();
  const f = parseFilter(await searchParams);
  const [page, deps, cls, settings, phones] = await Promise.all([
    loadList(ctx, f),
    ctx.supabase.from("departments").select("id, name, sort_order").order("sort_order"),
    ctx.supabase.from("class_levels").select("id, name, department_id, sort_order").order("sort_order"),
    ctx.supabase.from("settings").select("exam_venue, exam_time").eq("id", true).single(),
    officePhones(),
  ]);
  if (!page) throw new Error("applications list unavailable");

  await ctx.supabase.rpc("log_event", {
    p_action: "view_list",
    p_detail: { list: "applications", shown: page.rows.length, total: page.total, filter: filterArg(matchOf(f)) },
  });

  const photos = await signedPhotos(page.rows.map((r) => r.photo_path));
  const w = admin.applications;
  const rows: TableRow[] = page.rows.map((r) => ({
    id: r.id,
    reg_no: r.reg_no,
    student_name: r.student_name,
    photo: r.photo_path ? (photos[r.photo_path] ?? null) : null,
    department: departmentLine(r),
    mobile: showPhone(r.guardian_mobile),
    whatsapp: r.whatsapp,
    email: r.email,
    applied: formatDate(r.created_at),
    // The date only, to keep a row on one line; the time is on the profile.
    exam: r.exam_at ? formatDate(r.exam_at) : null,
    status: r.status as DisplayStatus,
    status_label: messages.status_labels[r.status as keyof typeof messages.status_labels] ?? r.status,
    email_kinds: emailKindsFor(r),
    wa: whatsappVars(r),
  }));

  const departments = (deps.data ?? []).map((d) => ({ value: d.id, label: d.name }));
  const names = new Map(departments.map((d) => [d.value, d.label]));
  const groups = new Map<string, ClassGroup>();
  for (const c of cls.data ?? []) {
    const label = names.get(c.department_id) ?? "";
    if (!groups.has(c.department_id)) groups.set(c.department_id, { label, options: [] });
    groups.get(c.department_id)!.options.push({ value: c.id, label: c.name });
  }
  const filterParams: Record<string, string> = Object.fromEntries(new URL(listHref(f), "http://x").searchParams);
  const time = settings.data?.exam_time?.slice(0, 5) ?? "09:00";

  return (
    <>
      {/* The top bar shows the title; the heading is for screen readers and the outline. */}
      <h1 className="sr-only">{w.title}</h1>
      <StatusTabs f={f} all={page.all} tabs={page.tabs} words={w} />
      <FilterForm f={f} words={w} departments={departments} classes={[...groups.values()]} typeOptions={optionsOf("admission_type")} residencyOptions={optionsOf("residency")} />
      <ApplicationsTable
        rows={rows}
        total={page.total}
        filter={filterParams}
        canContact={can(ctx.role, "contact")}
        canExport={can(ctx.role, "export")}
        words={w}
        scheduleWords={{ ...admin.schedule, cancel: admin.common.cancel, close: admin.common.close }}
        emailWords={{
          trigger: w.action_email,
          title: admin.application.email_choose,
          to: admin.application.email_to,
          send: admin.application.email_send,
          cancel: admin.common.cancel,
          close: admin.common.close,
          kinds: admin.email_kinds,
        }}
        whatsapp={{ words: whatsappWords(), phones }}
        schedule={{ venue: settings.data?.exam_venue ?? "", time, maxPerMinute: mailMaxPerMinute() }}
        field={fieldWords}
        empty={page.all === 0 && !hasFilters(f) ? w.empty : w.no_match}
      />
      {page.total > 0 && <Pager f={f} total={page.total} words={w} />}
    </>
  );
}

function ListSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-12" />
      <Skeleton className="h-28" />
      <Skeleton className="h-96" />
    </div>
  );
}

export default function ApplicationsPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <Applications searchParams={searchParams} />
    </Suspense>
  );
}
