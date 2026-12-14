// Phase 7's reads: the exam dates, the dashboard's numbers and the audit log page, through the
// security-invoker functions of migration 20261216090000 (RLS decides).
import "server-only";

import type { StaffContext } from "./guard";

export type ExamDate = { date: string; total: number; waiting: number; done: number; published: number };

export type Dashboard = {
  session: string;
  sessions: string[];
  today: string;
  tiles: Record<"total" | "this_week" | "last_week" | "pending" | "examined" | "passed" | "failed" | "absent" | "admitted", number>;
  by_status: Record<string, number>;
  weekly: { week: string; count: number }[];
  departments: { id: string; name: string; is_active: boolean; total: number; examined: number; passed: number; failed: number; absent: number }[];
  divisions: { name: string; count: number }[];
  funnel: Record<"applied" | "scheduled" | "examined" | "passed" | "admitted", number>;
  today_exams: { total: number; waiting: number };
  recent: { id: string; reg_no: string; student_name: string; department: string; class_level: string | null; status: string; created_at: string }[];
  activity: AuditRow[];
};

export type AuditRow = {
  id?: number;
  at: string;
  actor_name: string;
  user_id?: string | null;
  action: string;
  application_id: string | null;
  reg_no: string | null;
  detail: Record<string, unknown> | null;
};

export type AuditPage = { total: number; actors: { user_id: string; name: string }[]; rows: AuditRow[] };

export async function loadExamDates(ctx: StaffContext): Promise<ExamDate[] | null> {
  const { data, error } = await ctx.supabase.rpc("admin_exam_dates");
  if (error) return null;
  return (data as unknown as ExamDate[]) ?? [];
}

export async function loadDashboard(ctx: StaffContext, session?: string): Promise<Dashboard | null> {
  const { data, error } = await ctx.supabase.rpc("admin_dashboard", { p: session ? { session } : {} });
  if (error) return null;
  return data as unknown as Dashboard;
}

export async function loadAudit(ctx: StaffContext, p: Record<string, string | number>): Promise<AuditPage | null> {
  const { data, error } = await ctx.supabase.rpc("admin_audit_log", { p });
  if (error) return null;
  return data as unknown as AuditPage;
}

/** The classes of each department, for the exam-day class choice. */
export async function loadClasses(ctx: StaffContext): Promise<{ id: string; name: string; department_id: string }[]> {
  const { data } = await ctx.supabase.from("class_levels").select("id, name, department_id, is_active, sort_order").order("sort_order");
  return (data ?? []).filter((c) => c.is_active).map(({ id, name, department_id }) => ({ id, name, department_id }));
}

/** Today in Dhaka plus n days, as YYYY-MM-DD. */
export function dhakaDate(plusDays = 0): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date(Date.now() + plusDays * 86_400_000));
}

/** The Dhaka date (YYYY-MM-DD) of an exam time, for /admin/exams?date=. */
export const examDay = (at: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date(at));
