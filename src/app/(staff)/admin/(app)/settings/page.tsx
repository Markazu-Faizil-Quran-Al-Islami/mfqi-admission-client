// /admin/settings (managers; docs/02 → "Other admin screens").
import { Suspense } from "react";

import { NoPermission } from "@/components/admin/no-permission";
import { type DepartmentRow, type SettingsData, SettingsScreen } from "@/components/admin/settings-screen";
import { Skeleton } from "@/components/ui/skeleton";
import { loadCounts } from "@/lib/admin/data";
import { fieldWords } from "@/lib/admin/field-words";
import { requireStaff } from "@/lib/admin/guard";
import { can } from "@/lib/admin/permissions";
import { toBn } from "@/lib/bn";
import { admin } from "@/lib/content";

export const metadata = { title: admin.settings.title };

async function Settings() {
  const ctx = await requireStaff();
  if (!can(ctx.role, "settings")) return <NoPermission />;
  const [{ data: s }, { data: deps }, { data: classes }, counts] = await Promise.all([
    ctx.supabase.from("settings").select("*").eq("id", true).single(),
    ctx.supabase.from("departments").select("id, name, is_active, sort_order").order("sort_order"),
    ctx.supabase.from("class_levels").select("id, name, is_active, sort_order, department_id").order("sort_order"),
    loadCounts(ctx),
  ]);
  if (!s) throw new Error("settings row missing");
  const countOf = new Map(counts.by_department.map((d) => [d.id, d.count]));
  const departments: DepartmentRow[] = (deps ?? []).map((d) => ({
    id: d.id,
    name: d.name,
    active: d.is_active,
    count: admin.settings.applications_count.replace("{count}", toBn(countOf.get(d.id) ?? 0)),
    classes: (classes ?? []).filter((c) => c.department_id === d.id).map((c) => ({ id: c.id, name: c.name, active: c.is_active })),
  }));
  return (
    <>
      {/* The top bar shows the title; the heading is for screen readers and the outline. */}
      <h1 className="sr-only">{admin.settings.title}</h1>
      <SettingsScreen
        s={s as unknown as SettingsData}
        departments={departments}
        canMfa={can(ctx.role, "audit")}
        w={admin.settings}
        common={admin.common}
        field={fieldWords}
      />
    </>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[40rem]" />}>
      <Settings />
    </Suspense>
  );
}
