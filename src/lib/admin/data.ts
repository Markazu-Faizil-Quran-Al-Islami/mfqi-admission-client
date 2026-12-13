// What the admin shell and the dashboard read, as the signed-in member (RLS decides).
import "server-only";

import { toBn } from "@/lib/bn";
import { admin, messages } from "@/lib/content";

import type { StaffContext } from "./guard";
import { can } from "./permissions";
import type { NavItem } from "@/components/admin/nav-list";

export type Counts = {
  total: number;
  by_status: Record<string, number>;
  by_department: { id: string; name: string; is_active: boolean; count: number; pending: number }[];
};

export const EMPTY_COUNTS: Counts = { total: 0, by_status: {}, by_department: [] };

export async function loadCounts(ctx: StaffContext): Promise<Counts> {
  const { data, error } = await ctx.supabase.rpc("application_counts");
  return error || !data ? EMPTY_COUNTS : (data as unknown as Counts);
}

export async function loadRegistrationOpen(ctx: StaffContext): Promise<boolean> {
  const { data } = await ctx.supabase.from("settings").select("registration_open").eq("id", true).single();
  return Boolean(data?.registration_open);
}

/** The menu for this member's role (docs/02 → "Admin layout"). */
export function navFor(ctx: StaffContext, counts: Counts): NavItem[] {
  const n = admin.nav;
  const pending = counts.by_status.pending ?? 0;
  const items: (NavItem | false)[] = [
    { key: "dashboard", href: "/admin", label: n.dashboard },
    {
      key: "applications",
      href: "/admin/applications",
      label: n.applications,
      badge: pending ? { text: toBn(pending), label: n.pending_count.replace("{count}", toBn(pending)) } : undefined,
      childrenLabel: n.departments_label,
      children: counts.by_department
        .filter((d) => d.is_active)
        .map((d) => ({ id: d.id, href: `/admin/applications?department=${d.id}`, label: d.name, count: toBn(d.count) })),
    },
    can(ctx.role, "results") && { key: "exams", href: "/admin/exams", label: n.exams },
    can(ctx.role, "email_log") && { key: "emails", href: "/admin/emails", label: n.emails },
    can(ctx.role, "audit") && { key: "audit", href: "/admin/audit", label: n.audit },
    can(ctx.role, "users") && { key: "users", href: "/admin/users", label: n.users },
    can(ctx.role, "settings") && { key: "settings", href: "/admin/settings", label: n.settings },
  ];
  return items.filter((i): i is NavItem => Boolean(i));
}

/** The top bar's title for each admin path. */
export const TITLES: Record<string, string> = {
  "/admin": admin.dashboard.title,
  "/admin/applications": admin.nav.applications,
  "/admin/exams": admin.nav.exams,
  "/admin/emails": admin.nav.emails,
  "/admin/audit": admin.nav.audit,
  "/admin/users": admin.users.title,
  "/admin/settings": admin.settings.title,
  "/admin/account": admin.account.title,
};

export const roleLabel = (role: string) => messages.role_labels[role as keyof typeof messages.role_labels] ?? role;
