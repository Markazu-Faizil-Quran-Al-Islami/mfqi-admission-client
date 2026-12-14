// Phase 7 (docs/plans/phase-7.md): the dashboard's numbers, the exam dates and the audit log
// page, as database functions under RLS.
import { describe, expect, it } from "vitest";

import { DEPARTMENTS } from "./fixtures";
import { admin, anon, atAal1, examiner, outsider, service, setupTestDb, superAdmin, type Actor } from "./harness";

const db = setupTestDb();

type Dashboard = {
  session: string;
  sessions: string[];
  today: string;
  tiles: Record<string, number>;
  by_status: Record<string, number>;
  weekly: { week: string; count: number }[];
  departments: { id: string; name: string; total: number; examined: number; passed: number; failed: number; absent: number }[];
  divisions: { name: string; count: number }[];
  funnel: Record<string, number>;
  today_exams: { total: number; waiting: number };
  recent: Record<string, unknown>[];
  activity: Record<string, unknown>[];
};

const dashboard = async (actor: Actor, p: Record<string, unknown> = {}) =>
  ((await db().one(actor, "select public.admin_dashboard($1::jsonb) as r", [JSON.stringify(p)]))?.r ?? null) as Dashboard | null;

/** Six applications in two departments over the statuses. */
async function six() {
  await db().openRegistration();
  const rows = {
    pending: await db().applicationIn("pending", { perm_division: "ঢাকা" }),
    scheduled: await db().applicationIn("exam_scheduled", { perm_division: "ঢাকা" }),
    passed: await db().applicationIn("passed", { perm_division: "রংপুর" }),
    failed: await db().applicationIn("failed", { department_id: DEPARTMENTS.nazera, class_level_id: null, perm_division: "ঢাকা" }),
    absent: await db().applicationIn("absent", { department_id: DEPARTMENTS.nazera, class_level_id: null, perm_division: "খুলনা" }),
    admitted: await db().applicationIn("passed", { perm_division: "রংপুর" }),
  };
  // The admitted one passed the exam first.
  await db().sys("update public.applications set status = 'admitted', admission_no = 'D-1', admitted_at = now() where id = $1", [rows.admitted.id]);
  return rows;
}

describe("admin_dashboard()", () => {
  it("counts the tiles, statuses, departments, divisions and the funnel", async () => {
    await six();
    const d = (await dashboard(admin))!;
    expect(d.session).toBe("১৪৪৮-১৪৪৯ হিজরি");
    expect(d.tiles).toEqual({ total: 6, this_week: 6, last_week: 0, pending: 1, examined: 3, passed: 1, failed: 1, absent: 1, admitted: 1 });
    expect(d.by_status).toEqual({ pending: 1, exam_scheduled: 1, passed: 1, failed: 1, absent: 1, admitted: 1 });
    const kitab = d.departments.find((x) => x.id === DEPARTMENTS.kitab)!;
    const nazera = d.departments.find((x) => x.id === DEPARTMENTS.nazera)!;
    expect(kitab).toMatchObject({ total: 4, examined: 2, passed: 2, failed: 0, absent: 0 });
    expect(nazera).toMatchObject({ total: 2, examined: 1, passed: 0, failed: 1, absent: 1 });
    expect(d.divisions).toEqual([
      { name: "ঢাকা", count: 3 },
      { name: "রংপুর", count: 2 },
      { name: "খুলনা", count: 1 },
    ]);
    expect(d.funnel).toEqual({ applied: 6, scheduled: 5, examined: 3, passed: 2, admitted: 1 });
    expect(d.recent).toHaveLength(6);
    expect(Object.keys(d.recent[0])).not.toContain("access_token");
  });

  it("buckets weeks from Saturday to Friday in Dhaka, with empty weeks in between", async () => {
    const { pending, scheduled } = await six();
    await db().sys("alter table public.applications disable trigger applications_guard");
    // Friday 2026-11-27 23:30 Dhaka (17:30 UTC) belongs to the week of Saturday 2026-11-21;
    // Saturday 2026-11-28 00:30 Dhaka (27th, 18:30 UTC) starts the next one.
    await db().sys("update public.applications set created_at = '2026-11-27 17:30+00' where id = $1", [pending.id]);
    await db().sys("update public.applications set created_at = '2026-11-27 18:30+00' where id = $1", [scheduled.id]);
    await db().sys("alter table public.applications enable trigger applications_guard");
    const d = (await dashboard(admin))!;
    expect(d.weekly[0]).toEqual({ week: "2026-11-21", count: 1 });
    expect(d.weekly[1]).toEqual({ week: "2026-11-28", count: 1 });
    // Every week up to this one, each a Saturday.
    expect(d.weekly.every((w) => new Date(`${w.week}T00:00:00Z`).getUTCDay() === 6)).toBe(true);
    expect(d.weekly.reduce((n, w) => n + w.count, 0)).toBe(6);
  });

  it("follows the session asked for, and lists the sessions", async () => {
    await six();
    const d = (await dashboard(admin, { session: "১৪৪৭-১৪৪৮ হিজরি" }))!;
    expect(d.tiles.total).toBe(0);
    expect(d.sessions).toEqual(["১৪৪৮-১৪৪৯ হিজরি", "১৪৪৭-১৪৪৮ হিজরি"]);
  });

  it("counts today's exams in Dhaka time", async () => {
    const { scheduled } = await six();
    await db().sys("update public.applications set exam_at = now() where id = $1", [scheduled.id]);
    expect((await dashboard(admin))!.today_exams).toEqual({ total: 1, waiting: 1 });
  });

  it("shows the recent activity to the super admin only", async () => {
    await six();
    expect((await dashboard(superAdmin))!.activity.length).toBeGreaterThan(0);
    expect((await dashboard(admin))!.activity).toEqual([]);
    expect((await dashboard(examiner))!.activity).toEqual([]);
  });

  it("gives nothing to a non-member or before the authenticator", async () => {
    await six();
    for (const actor of [outsider, atAal1(admin)]) {
      const d = (await dashboard(actor))!;
      expect(d.tiles.total).toBe(0);
      expect(d.recent).toEqual([]);
    }
  });
});

describe("admin_exam_dates()", () => {
  it("gives each exam date in Dhaka with its counts, newest first", async () => {
    const { scheduled, passed } = await six();
    await db().sys("update public.applications set result_published_at = now() where id = $1", [passed.id]);
    await db().sys("update public.applications set exam_at = '2027-01-15 20:00+00' where id = $1", [scheduled.id]); // 16th in Dhaka
    const r = (await db().one(admin, "select public.admin_exam_dates() as r"))!.r as Record<string, unknown>[];
    expect(r[0]).toEqual({ date: "2027-01-16", total: 1, waiting: 1, done: 0, published: 0 });
    expect(r[1]).toEqual({ date: "2027-01-09", total: 4, waiting: 0, done: 3, published: 1 });
  });
});

describe("admin_audit_log()", () => {
  const log = async (actor: Actor, p: Record<string, unknown> = {}) =>
    (await db().one(actor, "select public.admin_audit_log($1::jsonb) as r", [JSON.stringify(p)]))!.r as {
      total: number;
      actors: { user_id: string; name: string }[];
      rows: Record<string, unknown>[];
    };

  it("pages the log with names and registration numbers, for the super admin only", async () => {
    const { pending } = await six();
    await db().as(admin, "select public.log_event('view_application', $1, '{}'::jsonb)", [pending.id]);
    const r = await log(superAdmin, { action: "view_application" });
    expect(r.total).toBe(1);
    expect(r.rows[0]).toMatchObject({ action: "view_application", application_id: pending.id, reg_no: pending.reg_no });
    expect(r.actors.map((x) => x.user_id)).toContain((r.rows[0] as { user_id: string }).user_id);
    expect((await log(admin)).rows).toEqual([]);
    expect((await log(examiner)).total).toBe(0);
  });

  it("keeps a deleted application's number from the detail", async () => {
    const { failed } = await six();
    await db().as(superAdmin, "delete from public.applications where id = $1", [failed.id]);
    const r = await log(superAdmin, { action: "application_deleted" });
    expect(r.rows[0]).toMatchObject({ reg_no: failed.reg_no, application_id: null });
  });

  it("filters by dates in Dhaka time and pages", async () => {
    await six();
    const all = await log(superAdmin);
    expect(all.total).toBeGreaterThan(5);
    expect((await log(superAdmin, { size: 2 })).rows).toHaveLength(2);
    expect((await log(superAdmin, { from: "2099-01-01" })).total).toBe(0);
  });
});

describe("rights", () => {
  it.each([
    ["admin_dashboard", "select public.admin_dashboard('{}'::jsonb)"],
    ["admin_exam_dates", "select public.admin_exam_dates()"],
    ["admin_audit_log", "select public.admin_audit_log('{}'::jsonb)"],
  ])("%s is refused to anon and the server's secret key", async (_name, sql) => {
    await db().refused(anon, sql, [], "42501");
    await db().refused(service, sql, [], "42501");
  });
});
