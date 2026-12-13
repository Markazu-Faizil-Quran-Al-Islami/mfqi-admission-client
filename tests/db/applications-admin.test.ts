// Phase 6 (docs/plans/phase-6.md): the list, full rows, ids, one application's history and the
// email log, as database functions under RLS.
import { describe, expect, it } from "vitest";

import { CLASSES, DEPARTMENTS, STAFF_NAMES, USERS } from "./fixtures";
import { admin, anon, atAal1, disabledStaff, examiner, outsider, service, setupTestDb, superAdmin, type Actor } from "./harness";

const db = setupTestDb();

type Page = { total: number; all: number; tabs: Record<string, number>; rows: Record<string, unknown>[] };

const list = async (actor: Actor, p: Record<string, unknown> = {}) =>
  ((await db().one(actor, "select public.admin_applications($1::jsonb) as r", [JSON.stringify(p)]))?.r ?? null) as Page | null;

/** Three applications: two pending in কিতাব বিভাগ, one scheduled in নাজেরা বিভাগ. */
async function three() {
  await db().openRegistration();
  const a = await db().applicationIn("pending", { student_name: "আব্দুল্লাহ", email: "first@example.com" });
  const b = await db().applicationIn("pending", { student_name: "আব্দুর রহমান", guardian_mobile: "01911223344", class_level_id: CLASSES.kafiya, admission_type: "old" });
  const c = await db().applicationIn("exam_scheduled", { student_name: "মুহাম্মাদ", department_id: DEPARTMENTS.nazera, class_level_id: null, residency: "non_residential" });
  // One transaction gives every row the same now(): spread them over three days. created_at
  // is guarded against every change, so the guard is off for this set-up only (rolled back).
  await db().sys("alter table public.applications disable trigger applications_guard");
  for (const [i, x] of [a, b, c].entries()) {
    await db().sys("update public.applications set created_at = $2 where id = $1", [x.id, `2027-01-0${i + 1} 06:00+00`]);
  }
  await db().sys("alter table public.applications enable trigger applications_guard");
  return { a, b, c };
}

describe("admin_applications()", () => {
  it("gives a page newest first, the total and the tab counts", async () => {
    const { a, b, c } = await three();
    const r = (await list(examiner))!;
    expect(r.total).toBe(3);
    expect(r.all).toBe(3);
    expect(r.tabs).toEqual({ pending: 2, exam_scheduled: 1 });
    expect(r.rows.map((x) => x.id)).toEqual([c.id, b.id, a.id]);
    expect(r.rows[0]).toMatchObject({ department: "নাজেরা বিভাগ", class_level: null, status: "exam_scheduled" });
    expect(r.rows[1]).toMatchObject({ department: "কিতাব বিভাগ", class_level: "কাফিয়া" });
    // The list carries no access token and no note.
    expect(Object.keys(r.rows[0])).not.toContain("access_token");
    expect(Object.keys(r.rows[0])).not.toContain("staff_note");
  });

  it("keeps the tab counts while a tab is chosen", async () => {
    await three();
    const r = (await list(admin, { status: "pending" }))!;
    expect(r.total).toBe(2);
    expect(r.all).toBe(3);
    expect(r.tabs).toEqual({ pending: 2, exam_scheduled: 1 });
    expect(r.rows.every((x) => x.status === "pending")).toBe(true);
  });

  it.each([
    [{ department: DEPARTMENTS.nazera }, ["মুহাম্মাদ"]],
    [{ class: CLASSES.kafiya }, ["আব্দুর রহমান"]],
    [{ type: "old" }, ["আব্দুর রহমান"]],
    [{ residency: "non_residential" }, ["মুহাম্মাদ"]],
    [{ q: "আব্দু" }, ["আব্দুর রহমান", "আব্দুল্লাহ"]],
    [{ q: "FIRST@" }, ["আব্দুল্লাহ"]],
    [{ q: "1122", q_digits: "1122" }, ["আব্দুর রহমান"]],
    [{ published: "yes" }, []],
    [{ published: "no", status: "exam_scheduled" }, ["মুহাম্মাদ"]],
    [{ exam_date: "2027-01-09" }, ["মুহাম্মাদ"]],
  ])("filters by %j", async (p, names) => {
    await three();
    const r = (await list(admin, p))!;
    expect(r.rows.map((x) => x.student_name)).toEqual(names);
  });

  it("searches registration numbers", async () => {
    const { b } = await three();
    const r = (await list(admin, { q: b.reg_no.slice(-4) }))!;
    expect(r.rows.map((x) => x.id)).toContain(b.id);
  });

  it("filters by the date applied, in Dhaka time", async () => {
    const { a } = await three();
    // 20:00 UTC on 31 December is already 1 January in Dhaka.
    await db().sys("alter table public.applications disable trigger applications_guard");
    await db().sys("update public.applications set created_at = '2026-12-31 20:00+00' where id = $1", [a.id]);
    await db().sys("alter table public.applications enable trigger applications_guard");
    expect((await list(admin, { from: "2027-01-01", to: "2027-01-01" }))!.rows.map((x) => x.id)).toEqual([a.id]);
    expect((await list(admin, { to: "2026-12-31" }))!.rows).toEqual([]);
  });

  it("pages, with the size kept between 1 and 100", async () => {
    await three();
    const first = (await list(admin, { size: 2, page: 1 }))!;
    const second = (await list(admin, { size: 2, page: 2 }))!;
    expect(first.rows).toHaveLength(2);
    expect(second.rows).toHaveLength(1);
    expect(second.total).toBe(3);
    expect((await list(admin, { size: 1000 }))!.rows).toHaveLength(3);
  });

  it("gives nothing to an aal1 token, a disabled member or an outsider", async () => {
    await three();
    for (const actor of [atAal1(admin), disabledStaff, outsider]) {
      expect(await list(actor)).toEqual({ total: 0, all: 0, tabs: {}, rows: [] });
    }
  });

  it("is refused to anon and to the server's secret key", async () => {
    for (const actor of [anon, service]) {
      await db().refused(actor, "select public.admin_applications('{}'::jsonb)", [], "42501");
    }
  });
});

describe("admin_application_rows() and admin_application_ids()", () => {
  it("gives full rows with the names, by ids", async () => {
    const { a, c } = await three();
    await db().sys("update public.applications set examined_by = $2 where id = $1", [c.id, USERS.examiner]);
    const { r } = (await db().one(admin, "select public.admin_application_rows($1::jsonb) as r", [JSON.stringify({ ids: [a.id, c.id] })])) as { r: Record<string, unknown>[] };
    expect(r.map((x) => x.id)).toEqual([c.id, a.id]);
    expect(r[0]).toMatchObject({ department: "নাজেরা বিভাগ", examined_by_name: STAFF_NAMES.examiner });
    expect(r[1]).toMatchObject({ class_level: "ইবতেদায়ী", access_token: a.access_token, email: "first@example.com" });
  });

  it("gives the ids matching a filter", async () => {
    const { a, b } = await three();
    const { r } = (await db().one(examiner, "select public.admin_application_ids($1::jsonb) as r", [JSON.stringify({ status: "pending" })])) as { r: string[] };
    expect(r).toEqual([b.id, a.id]);
  });

  it("gives nothing to an outsider", async () => {
    await three();
    expect(await db().one(outsider, "select public.admin_application_rows('{}'::jsonb) as r")).toEqual({ r: [] });
    expect(await db().one(outsider, "select public.admin_application_ids('{}'::jsonb) as r")).toEqual({ r: [] });
  });
});

describe("application_history()", () => {
  it("joins this application's audit rows and emails, newest first, without page views", async () => {
    const { a, b } = await three();
    await db().as(admin, "update public.applications set status = 'exam_scheduled', exam_at = '2027-01-09 03:00+00' where id = $1", [a.id]);
    await db().as(admin, "select public.log_event('view_application', $1, null)", [a.id]);
    await db().as(admin, "select public.log_event('email_sent', $1, '{\"kind\":\"exam_schedule\"}')", [a.id]);
    await db().as(admin, "insert into public.email_log (application_id, to_email, kind, status, sent_by) values ($1, 'first@example.com', 'exam_schedule', 'sent', $2)", [a.id, USERS.admin]);
    await db().as(admin, "update public.applications set staff_note = 'x' where id = $1", [b.id]);

    const { h } = (await db().one(admin, "select public.application_history($1) as h", [a.id])) as { h: Record<string, unknown>[] };
    const actions = h.map((x) => (x.type === "email" ? `email:${x.kind}` : x.action));
    expect(actions).toEqual(expect.arrayContaining(["email:exam_schedule", "status_changed", "exam_scheduled", "application_submitted"]));
    expect(actions).not.toContain("view_application");
    expect(actions).not.toContain("email_sent");
    expect(actions).not.toContain("note_changed"); // that was application b
    expect(h.find((x) => x.type === "email")).toMatchObject({ actor: STAFF_NAMES.admin, status: "sent" });
  });

  it("is for managers only", async () => {
    const { a } = await three();
    expect(await db().one(superAdmin, "select jsonb_array_length(public.application_history($1)) > 0 as ok", [a.id])).toEqual({ ok: true });
    for (const actor of [examiner, atAal1(admin), outsider, disabledStaff]) {
      await db().refused(actor, "select public.application_history($1)", [a.id], "42501");
    }
    await db().refused(anon, "select public.application_history($1)", [a.id], "42501");
  });
});

describe("admin_email_log()", () => {
  it("pages the email log with the registration number and the sender, for managers", async () => {
    const { a } = await three();
    await db().as(admin, "insert into public.email_log (application_id, to_email, kind, status, error, sent_by) values ($1, 'first@example.com', 'exam_schedule', 'failed', 'timeout', $2)", [a.id, USERS.admin]);
    await db().as(service, "insert into public.email_log (application_id, to_email, kind, status) values ($1, 'first@example.com', 'registration', 'sent')", [a.id]);
    const { r } = (await db().one(admin, "select public.admin_email_log($1::jsonb) as r", [JSON.stringify({ status: "failed" })])) as { r: { total: number; rows: Record<string, unknown>[] } };
    expect(r.total).toBe(1);
    expect(r.rows[0]).toMatchObject({ kind: "exam_schedule", status: "failed", error: "timeout", reg_no: a.reg_no, sent_by: STAFF_NAMES.admin, application_status: "pending" });
    const all = (await db().one(superAdmin, "select public.admin_email_log('{}'::jsonb) as r")) as { r: { total: number } };
    expect(all.r.total).toBe(2);
  });

  it("shows an examiner nothing (RLS on the email log)", async () => {
    const { a } = await three();
    await db().as(service, "insert into public.email_log (application_id, to_email, kind, status) values ($1, 'first@example.com', 'registration', 'sent')", [a.id]);
    expect(await db().one(examiner, "select public.admin_email_log('{}'::jsonb) as r")).toEqual({ r: { total: 0, rows: [] } });
  });
});

describe("rights of the new functions", () => {
  it("only authenticated may execute them, and anon has nothing", async () => {
    const rows = await db().sys(
      `select p.proname, r.rolname, has_function_privilege(r.rolname, p.oid, 'execute') as ok
         from pg_proc p cross join (values ('anon'), ('authenticated'), ('service_role')) r(rolname)
        where p.proname in ('admin_applications', 'admin_application_rows', 'admin_application_ids', 'application_history', 'admin_email_log', 'application_matches')
        order by 1, 2`,
    );
    for (const row of rows) expect(row.ok, `${row.proname} for ${row.rolname}`).toBe(row.rolname === "authenticated");
    expect(rows).toHaveLength(18);
  });
});
