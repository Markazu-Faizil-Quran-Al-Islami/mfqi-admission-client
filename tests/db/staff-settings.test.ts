// docs/05-DATABASE.md → public.staff ("at least one active super admin always exists",
// membership changes logged) and public.settings (changes stamped and logged).
import { describe, expect, it } from "vitest";

import { STAFF_NAMES, USERS } from "./fixtures";
import { admin, superAdmin, system, setupTestDb } from "./harness";

const db = setupTestDb();

const SECOND_SUPER = `insert into public.staff (user_id, full_name, role) values ('${USERS.newcomer}', 'Super Admin Two', 'super_admin')`;

describe("the last active super admin", () => {
  it.each([
    ["demoted", "update public.staff set role = 'admin' where user_id = $1"],
    ["disabled", "update public.staff set is_active = false where user_id = $1"],
    ["removed", "delete from public.staff where user_id = $1"],
  ])("cannot be %s, by themself", async (_name, sql) => {
    const err = await db().refused(superAdmin, sql, [USERS.superAdmin], "23514");
    expect(err.message).toBe("at least one active super admin must remain");
  });

  it.each([
    ["demoted", "update public.staff set role = 'admin' where user_id = $1"],
    ["disabled", "update public.staff set is_active = false where user_id = $1"],
    ["removed", "delete from public.staff where user_id = $1"],
  ])("cannot be %s even without a session (any path)", async (_name, sql) => {
    await db().refused(system, sql, [USERS.superAdmin], "23514");
  });

  it("is not counted when disabled: a disabled super admin does not keep the rule satisfied", async () => {
    await db().sys(`${SECOND_SUPER}`);
    await db().sys("update public.staff set is_active = false where user_id = $1", [USERS.newcomer]);
    await db().refused(superAdmin, "update public.staff set role = 'admin' where user_id = $1", [USERS.superAdmin], "23514");
  });

  it("can step down once a second active super admin exists", async () => {
    await db().as(superAdmin, SECOND_SUPER);
    await db().as(superAdmin, "update public.staff set role = 'admin' where user_id = $1", [USERS.superAdmin]);
    const supers = await db().sys("select user_id from public.staff where role = 'super_admin' and is_active");
    expect(supers).toEqual([{ user_id: USERS.newcomer }]);
  });
});

describe("membership changes are logged", () => {
  it("added, role changed, disabled, enabled, removed: each with who did it", async () => {
    await db().as(superAdmin, "insert into public.staff (user_id, full_name, role) values ($1, 'নতুন সদস্য', 'examiner')", [USERS.newcomer]);
    await db().as(superAdmin, "update public.staff set role = 'admin' where user_id = $1", [USERS.newcomer]);
    await db().as(superAdmin, "update public.staff set is_active = false where user_id = $1", [USERS.newcomer]);
    await db().as(superAdmin, "update public.staff set is_active = true where user_id = $1", [USERS.newcomer]);
    await db().as(superAdmin, "delete from public.staff where user_id = $1", [USERS.newcomer]);

    const rows = await db().sys(
      "select action, user_id, actor_name, detail from public.audit_log where action like 'member_%' or action = 'role_changed' order by id",
    );
    // The fixtures' four members were added by the system when the template was built.
    expect(rows.slice(0, 4).every((r) => r.action === "member_added" && r.actor_name === "system")).toBe(true);
    const mine = rows.slice(4);
    expect(mine.map((r) => r.action)).toEqual([
      "member_added",
      "role_changed",
      "member_disabled",
      "member_enabled",
      "member_removed",
    ]);
    for (const r of mine) {
      expect(r).toMatchObject({ user_id: USERS.superAdmin, actor_name: STAFF_NAMES.superAdmin });
      expect((r.detail as Record<string, unknown>).member).toBe(USERS.newcomer);
    }
    expect(mine[1].detail).toMatchObject({ from: "examiner", to: "admin" });
  });
});

describe("settings", () => {
  it("logs opening and closing registration, with who did it", async () => {
    await db().as(admin, "update public.settings set registration_open = true");
    await db().as(admin, "update public.settings set registration_open = false");
    expect((await db().auditRows("registration_opened"))[0]).toMatchObject({ user_id: USERS.admin, actor_name: STAFF_NAMES.admin });
    expect(await db().auditRows("registration_closed")).toHaveLength(1);
  });

  it("logs any other change as settings_changed and stamps who and when", async () => {
    await db().as(admin, "update public.settings set exam_venue = 'মাদরাসা মিলনায়তন', updated_at = '2000-01-01'");
    const [s] = await db().sys("select updated_by, updated_at from public.settings");
    expect(s.updated_by).toBe(USERS.admin);
    expect((s.updated_at as Date).getFullYear()).toBeGreaterThan(2000);
    // The migration of 2026-12-13 also changed the closed message (logged as "system"); count this one.
    const mine = (await db().auditRows("settings_changed")).filter((r) => r.user_id === USERS.admin);
    expect(mine).toHaveLength(1);
  });

  it("only a super admin switches the MFA rule; the switch is logged", async () => {
    await db().refused(admin, "update public.settings set mfa_required = false", [], "42501");
    await db().as(superAdmin, "update public.settings set mfa_required = false");
    const rows = await db().auditRows("settings_changed");
    expect(rows.find((r) => r.user_id === USERS.superAdmin)).toMatchObject({ user_id: USERS.superAdmin });
  });

  it("is a single row", async () => {
    await db().refused(system, "insert into public.settings (id, session_label) values (false, 'x')", [], "23514");
    await db().refused(system, "insert into public.settings (session_label) values ('x')", [], "23505");
  });

  it("checks its limits", async () => {
    await db().refused(admin, "update public.settings set admission_deadline_days = 0", [], "23514");
    await db().refused(admin, "update public.settings set total_marks = 0", [], "23514");
    await db().refused(admin, "update public.settings set closed_message = repeat('ক', 501)", [], "23514");
  });
});
