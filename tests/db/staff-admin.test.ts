// Phase 5 (docs/plans/phase-5.md): the MFA rule in the policy helpers, my_access(),
// update_my_name() and application_counts().
import { describe, expect, it } from "vitest";

import { DEPARTMENTS, STAFF_NAMES, USERS } from "./fixtures";
import { admin, atAal1, disabledStaff, examiner, outsider, setupTestDb, superAdmin } from "./harness";

const db = setupTestDb();

describe("the second factor in the database", () => {
  it("an aal1 token sees nothing while MFA is required", async () => {
    expect(await db().as(atAal1(admin), "select * from public.settings")).toEqual([]);
    expect(await db().as(atAal1(superAdmin), "select * from public.staff")).toEqual([]);
    expect(await db().affects(atAal1(admin), "update public.settings set session_label = 'x' where true")).toBe(0);
  });

  it("an aal2 token sees what its role allows", async () => {
    expect(await db().as(admin, "select id from public.settings")).toHaveLength(1);
  });

  it("an aal1 token is enough once the super admin switches MFA off", async () => {
    await db().as(superAdmin, "update public.settings set mfa_required = false where true");
    expect(await db().as(atAal1(admin), "select id from public.settings")).toHaveLength(1);
  });

  it("an aal1 super admin cannot switch MFA off", async () => {
    expect(await db().affects(atAal1(superAdmin), "update public.settings set mfa_required = false where true")).toBe(0);
    expect((await db().sys("select mfa_required from public.settings"))[0].mfa_required).toBe(true);
  });
});

describe("my_access()", () => {
  it("answers before the second factor, with the caller's own row only", async () => {
    expect(await db().one(atAal1(examiner), "select public.my_access() as a")).toEqual({
      a: { role: "examiner", is_active: true, full_name: STAFF_NAMES.examiner, mfa_required: true },
    });
  });

  it("tells a disabled member they are disabled", async () => {
    expect((await db().one(disabledStaff, "select public.my_access() as a"))?.a).toMatchObject({ is_active: false });
  });

  it("is empty for a signed-in user who is not staff", async () => {
    expect(await db().one(outsider, "select public.my_access() as a")).toEqual({ a: null });
  });
});

describe("update_my_name()", () => {
  it("renames the caller only, and logs it", async () => {
    await db().as(examiner, "select public.update_my_name('  নতুন নাম  ')");
    const rows = await db().sys("select user_id, full_name from public.staff where user_id in ($1, $2) order by full_name", [USERS.examiner, USERS.admin]);
    expect(rows).toContainEqual({ user_id: USERS.examiner, full_name: "নতুন নাম" });
    expect(rows).toContainEqual({ user_id: USERS.admin, full_name: STAFF_NAMES.admin });
    const [log] = await db().auditRows("member_renamed");
    expect(log).toMatchObject({ user_id: USERS.examiner, detail: { member: USERS.examiner, from: STAFF_NAMES.examiner, to: "নতুন নাম" } });
  });

  it.each([["", "too short"], ["x", "too short"], ["ক".repeat(101), "too long"]])("refuses %j (%s)", async (name) => {
    await db().refused(admin, "select public.update_my_name($1)", [name], "22023");
  });

  it("refuses a disabled member, an outsider and an aal1 token", async () => {
    for (const actor of [disabledStaff, outsider, atAal1(admin)]) {
      await db().refused(actor, "select public.update_my_name('নাম')", [], "42501");
    }
  });

  it("logs nothing when the name does not change", async () => {
    await db().as(admin, "select public.update_my_name($1)", [STAFF_NAMES.admin]);
    expect(await db().auditRows("member_renamed")).toEqual([]);
  });
});

describe("application_counts()", () => {
  it("counts by department and status for staff", async () => {
    await db().openRegistration();
    await db().applicationIn("pending", { department_id: DEPARTMENTS.nazera, class_level_id: null });
    await db().applicationIn("exam_scheduled", { department_id: DEPARTMENTS.nazera, class_level_id: null, guardian_mobile: "01812345678", whatsapp: "01812345678", student_name: "দ্বিতীয় ছাত্র" });
    const { c } = (await db().one(examiner, "select public.application_counts() as c")) as { c: { total: number; by_status: Record<string, number>; by_department: { id: string; count: number; pending: number }[] } };
    expect(c.total).toBe(2);
    expect(c.by_status).toEqual({ pending: 1, exam_scheduled: 1 });
    expect(c.by_department.find((d) => d.id === DEPARTMENTS.nazera)).toMatchObject({ count: 2, pending: 1 });
    expect(c.by_department.find((d) => d.id === DEPARTMENTS.kitab)).toMatchObject({ count: 0, pending: 0 });
  });

  it("counts nothing for an outsider or an aal1 token (RLS)", async () => {
    await db().openRegistration();
    await db().applicationIn("pending", { department_id: DEPARTMENTS.nazera, class_level_id: null });
    for (const actor of [outsider, atAal1(admin)]) {
      const { c } = (await db().one(actor, "select public.application_counts() as c")) as { c: { total: number; by_department: unknown[] } };
      expect(c.total).toBe(0);
      expect(c.by_department).toEqual([]);
    }
  });
});
