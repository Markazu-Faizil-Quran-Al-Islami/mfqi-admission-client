// docs/05-DATABASE.md → public.audit_log: add-only for every role, postgres included;
// written only by triggers and log_event(); read by the super admin only.
// docs/06-SECURITY.md → pre-launch check 5.
import { describe, expect, it } from "vitest";

import { STAFF_NAMES, USERS } from "./fixtures";
import { admin, examiner, superAdmin, system, setupTestDb } from "./harness";

const db = setupTestDb();

const LOG_EVENT_ACTIONS = [
  "view_list",
  "view_application",
  "view_audit",
  "export",
  "email_sent",
  "whatsapp_opened",
  "pdf_downloaded",
  "login",
  "logout",
  "mfa_enrolled",
  "mfa_removed",
  "password_changed",
  "member_invited",
];

describe("the audit log is add-only", () => {
  it.each([
    ["update", "update public.audit_log set actor_name = 'someone else'"],
    ["delete", "delete from public.audit_log"],
    ["truncate", "truncate public.audit_log"],
  ])("refuses %s for postgres (no session)", async (_name, sql) => {
    const before = await db().sys("select count(*)::int as n from public.audit_log");
    const err = await db().refused(system, sql, [], "42501");
    expect(err.message).toBe("audit_log is add-only");
    expect(await db().sys("select count(*)::int as n from public.audit_log")).toEqual(before);
  });

  it.each([
    ["update", "update public.audit_log set actor_name = 'someone else'"],
    ["delete", "delete from public.audit_log"],
    ["truncate", "truncate public.audit_log"],
    ["insert", "insert into public.audit_log (actor_name, action) values ('x', 'login')"],
  ])("refuses %s for the super admin", async (_name, sql) => {
    await db().refused(superAdmin, sql, [], "42501");
  });

  it("a correction is a new row: the old rows stay as they were", async () => {
    await db().as(admin, "select public.log_event('login')");
    const [first] = await db().auditRows("login");
    await db().as(admin, "select public.log_event('logout')");
    expect((await db().auditRows("login"))[0]).toEqual(first);
  });

  it("keeps a removed member's name on their rows", async () => {
    await db().sys("insert into public.staff (user_id, full_name, role) values ($1, 'Super Admin Two', 'super_admin')", [USERS.newcomer]);
    await db().as(admin, "select public.log_event('login')");
    await db().as(superAdmin, "delete from public.staff where user_id = $1", [USERS.admin]);
    await db().sys("delete from auth.users where id = $1", [USERS.admin]);
    expect((await db().auditRows("login"))[0]).toMatchObject({ user_id: USERS.admin, actor_name: STAFF_NAMES.admin });
  });
});

describe("log_event(action, application_id, detail)", () => {
  it.each(LOG_EVENT_ACTIONS)("accepts %s from staff, in their own name", async (action) => {
    await db().as(examiner, "select public.log_event($1, null, $2::jsonb)", [action, JSON.stringify({ count: 25 })]);
    const [row] = await db().auditRows(action);
    expect(row).toMatchObject({
      user_id: USERS.examiner,
      actor_name: STAFF_NAMES.examiner,
      application_id: null,
      detail: { count: 25 },
    });
  });

  it("links an application", async () => {
    await db().openRegistration();
    const app = await db().submit();
    await db().as(admin, "select public.log_event('whatsapp_opened', $1)", [app.id]);
    expect((await db().auditRows("whatsapp_opened"))[0].application_id).toBe(app.id);
  });

  it.each([
    "application_deleted",
    "status_changed",
    "registration_opened",
    "role_changed",
    "anything_else",
  ])("refuses %s: trigger actions and unknown actions cannot be forged", async (action) => {
    const err = await db().refused(superAdmin, "select public.log_event($1)", [action], "22023");
    expect(err.message).toBe(`unknown action ${action}`);
  });
});

describe("who reads the audit log", () => {
  it("the super admin sees every row, other staff none", async () => {
    await db().as(admin, "select public.log_event('login')");
    const all = await db().sys("select count(*)::int as n from public.audit_log");
    expect(await db().as(superAdmin, "select count(*)::int as n from public.audit_log")).toEqual(all);
    expect(await db().as(admin, "select * from public.audit_log")).toEqual([]);
    expect(await db().as(examiner, "select * from public.audit_log")).toEqual([]);
  });
});
