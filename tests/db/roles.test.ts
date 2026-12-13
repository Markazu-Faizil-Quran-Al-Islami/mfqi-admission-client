// docs/01-PROJECT.md → "Roles" as the database enforces it (docs/05-DATABASE.md → "Access
// rules", "Status rules"); docs/06-SECURITY.md → pre-launch checks 3 and 4.
import { describe, expect, it } from "vitest";

import { CLASSES, DEPARTMENTS, USERS } from "./fixtures";
import { admin, examiner, superAdmin, setupTestDb } from "./harness";

const db = setupTestDb();

const OWN_EMAIL_LOG = `insert into public.email_log (application_id, to_email, kind, status, sent_by)
  values ($1, 'guardian@example.com', 'exam_schedule', 'sent', auth.uid())`;

async function withLogs() {
  await db().openRegistration();
  const app = await db().submit();
  await db().sys(
    "insert into public.email_log (application_id, to_email, kind, status) values ($1, 'a@example.com', 'registration', 'sent')",
    [app.id],
  );
  return app;
}

describe("every active staff member", () => {
  it.each([
    ["super admin", superAdmin],
    ["admin", admin],
    ["examiner", examiner],
  ])("can read applications, departments, classes, settings and the team (%s)", async (_name, actor) => {
    await db().openRegistration();
    await db().submit();
    expect(await db().as(actor, "select id from public.applications")).toHaveLength(1);
    expect(await db().as(actor, "select id from public.departments")).toHaveLength(4);
    expect(await db().as(actor, "select id from public.class_levels")).toHaveLength(5);
    expect(await db().as(actor, "select registration_open from public.settings")).toHaveLength(1);
    expect(await db().as(actor, "select user_id from public.staff")).toHaveLength(4);
  });

  it("cannot insert an application directly: an application is born only through submit_application()", async () => {
    await db().refused(superAdmin, "insert into public.applications (reg_no) values ('MFQ-26-9999')", [], "42501");
  });
});

describe("examiner (পরীক্ষক)", () => {
  it("marks a scheduled applicant absent", async () => {
    await db().openRegistration();
    const app = await db().applicationIn("exam_scheduled");
    await db().as(examiner, "update public.applications set status = 'absent', cancel_reason = 'অনুপস্থিত' where id = $1", [app.id]);
    expect((await db().application(app.id)).status).toBe("absent");
  });

  it("saves a result with marks, remark, class and last date to enrol, and corrects it", async () => {
    await db().openRegistration();
    const app = await db().applicationIn("exam_scheduled");
    await db().as(
      examiner,
      `update public.applications set status = 'passed', marks_obtained = 72.5, total_marks = 100,
         examiner_remark = 'ভালো', examined_by = auth.uid(), examined_at = now(),
         assigned_class_id = $2, admission_deadline = '2027-01-20' where id = $1`,
      [app.id, CLASSES.kafiya],
    );
    expect(await db().application(app.id)).toMatchObject({ status: "passed", marks_obtained: "72.50", examined_by: USERS.examiner });
    await db().as(examiner, "update public.applications set status = 'failed', marks_obtained = 30 where id = $1", [app.id]);
    await db().as(examiner, "update public.applications set status = 'passed', marks_obtained = 75 where id = $1", [app.id]);
    expect((await db().application(app.id)).status).toBe("passed");
  });

  it.each([
    ["schedule an exam", "pending", "status = 'exam_scheduled', exam_at = '2027-01-09 03:00+00'"],
    ["change the exam time", "exam_scheduled", "exam_at = '2027-02-01 03:00+00'"],
    ["publish a result", "passed", "result_published_at = now()"],
    ["cancel a scheduled application", "exam_scheduled", "status = 'cancelled', cancel_reason = 'x'"],
    ["cancel a passed application", "passed", "status = 'cancelled', cancel_reason = 'x'"],
    ["enrol a passed student", "passed", "status = 'admitted', admission_no = 'D-1'"],
    ["restore an absent applicant", "absent", "status = 'pending'"],
    ["edit the student's name", "exam_scheduled", "student_name = 'অন্য নাম'"],
    ["edit the guardian's mobile", "exam_scheduled", "guardian_mobile = '01999999999'"],
    ["write an office note", "exam_scheduled", "staff_note = 'x'"],
    ["enter marks for a pending application", "pending", "marks_obtained = 50, total_marks = 100"],
    ["mark the exam email as sent", "exam_scheduled", "exam_notified_at = now()"],
  ] as const)("cannot %s", async (_name, from, set) => {
    await db().openRegistration();
    const app = await db().applicationIn(from);
    const before = await db().application(app.id);
    await db().refused(examiner, `update public.applications set ${set} where id = $1`, [app.id]);
    expect(await db().application(app.id)).toEqual(before);
  });

  it("cannot delete an application", async () => {
    await db().openRegistration();
    await db().submit();
    expect(await db().affects(examiner, "delete from public.applications")).toBe(0);
  });

  it("cannot read the email log or the audit log", async () => {
    await withLogs();
    expect(await db().as(examiner, "select * from public.email_log")).toEqual([]);
    expect(await db().as(examiner, "select * from public.audit_log")).toEqual([]);
  });

  it("cannot change settings, departments, classes or the team", async () => {
    expect(await db().affects(examiner, "update public.settings set registration_open = true")).toBe(0);
    expect(await db().affects(examiner, "update public.departments set name = 'x'")).toBe(0);
    expect(await db().affects(examiner, "delete from public.class_levels")).toBe(0);
    await db().refused(examiner, "insert into public.departments (name) values ('নতুন')", [], "42501");
    await db().refused(examiner, "insert into public.class_levels (department_id, name) values ($1, 'নতুন')", [DEPARTMENTS.kitab], "42501");
    await db().refused(examiner, "insert into public.staff (user_id, full_name, role) values ($1, 'x', 'admin')", [USERS.newcomer], "42501");
    expect(await db().affects(examiner, "update public.staff set role = 'super_admin' where user_id = auth.uid()")).toBe(0);
  });
});

describe("admin (অ্যাডমিন)", () => {
  it("runs the workflow: schedule, result, publish, enrol, cancel, restore, notes, edits", async () => {
    await db().openRegistration();
    const app = await db().submit();
    const set = (sql: string) => db().as(admin, `update public.applications set ${sql} where id = $1`, [app.id]);
    await set("status = 'exam_scheduled', exam_at = '2027-01-09 03:00+00', exam_venue = 'মাদরাসা', exam_notified_at = now()");
    await set("status = 'passed', marks_obtained = 80, total_marks = 100, admission_deadline = '2027-01-20'");
    await set("result_published_at = now()");
    await set("status = 'admitted', admission_no = 'D-0001', receipt_no = 'R-1', admitted_at = now()");
    await set("staff_note = 'নোট', student_name = 'সংশোধিত নাম'");
    expect(await db().application(app.id)).toMatchObject({ status: "admitted", staff_note: "নোট", student_name: "সংশোধিত নাম" });

    const other = await db().applicationIn("exam_scheduled");
    await db().as(admin, "update public.applications set status = 'cancelled', cancel_reason = 'x' where id = $1", [other.id]);
    await db().as(admin, "update public.applications set status = 'pending' where id = $1", [other.id]);
    expect((await db().application(other.id)).status).toBe("pending");
  });

  it("opens and closes registration and manages departments and classes", async () => {
    await db().as(admin, "update public.settings set registration_open = true, session_label = '১৪৪৮'");
    await db().as(admin, "insert into public.departments (name, sort_order) values ('পরীক্ষার বিভাগ', 5)");
    await db().as(admin, "update public.class_levels set is_active = false where id = $1", [CLASSES.kafiya]);
    await db().as(admin, "delete from public.class_levels where id = $1", [CLASSES.inHiddenDept]);
    expect((await db().sys("select registration_open from public.settings"))[0].registration_open).toBe(true);
  });

  it("cannot delete a department or class that has applications (only hide it)", async () => {
    await db().openRegistration();
    await db().submit({ department_id: DEPARTMENTS.kitab, class_level_id: CLASSES.ibtedayi });
    await db().refused(admin, "delete from public.class_levels where id = $1", [CLASSES.ibtedayi], "23503");
    await db().refused(admin, "delete from public.departments where id = $1", [DEPARTMENTS.kitab], "23503");
    await db().as(admin, "update public.departments set is_active = false where id = $1", [DEPARTMENTS.kitab]);
  });

  it("reads the email log", async () => {
    await withLogs();
    expect(await db().as(admin, "select kind from public.email_log")).toEqual([{ kind: "registration" }]);
  });

  it("cannot read the audit log", async () => {
    await withLogs();
    expect((await db().sys("select * from public.audit_log")).length).toBeGreaterThan(0);
    expect(await db().as(admin, "select * from public.audit_log")).toEqual([]);
  });

  it("cannot delete an application", async () => {
    await db().openRegistration();
    const app = await db().submit();
    expect(await db().affects(admin, "delete from public.applications where id = $1", [app.id])).toBe(0);
    expect(await db().application(app.id)).toBeDefined();
  });

  it("cannot add a user, change a role, or disable or remove a member", async () => {
    await db().refused(admin, "insert into public.staff (user_id, full_name, role) values ($1, 'x', 'examiner')", [USERS.newcomer], "42501");
    expect(await db().affects(admin, "update public.staff set role = 'super_admin' where user_id = auth.uid()")).toBe(0);
    expect(await db().affects(admin, "update public.staff set role = 'admin' where user_id = $1", [USERS.examiner])).toBe(0);
    expect(await db().affects(admin, "update public.staff set is_active = false where user_id = $1", [USERS.superAdmin])).toBe(0);
    expect(await db().affects(admin, "delete from public.staff where user_id = $1", [USERS.examiner])).toBe(0);
  });

  it("cannot switch the MFA rule", async () => {
    const err = await db().refused(admin, "update public.settings set mfa_required = false", [], "42501");
    expect(err.message).toBe("only a super admin can change the MFA rule");
  });
});

describe("super admin (সুপার অ্যাডমিন)", () => {
  it("reads the audit log", async () => {
    await withLogs();
    expect((await db().as(superAdmin, "select action from public.audit_log")).length).toBeGreaterThan(0);
  });

  it("deletes an application, and the deletion stays in the log with the registration number and who did it", async () => {
    await db().openRegistration();
    const app = await db().applicationIn("exam_scheduled");
    expect(await db().affects(superAdmin, "delete from public.applications where id = $1", [app.id])).toBe(1);
    expect(await db().sys("select id from public.applications where id = $1", [app.id])).toEqual([]);
    const [row] = await db().auditRows("application_deleted");
    expect(row).toMatchObject({
      user_id: USERS.superAdmin,
      application_id: app.id,
      detail: { reg_no: app.reg_no, status: "exam_scheduled" },
    });
    // The application's earlier history outlives it (no foreign key on purpose).
    expect((await db().sys("select * from public.audit_log where application_id = $1", [app.id])).length).toBeGreaterThan(1);
  });

  it("keeps the application's email log rows when it is deleted, without the link", async () => {
    const app = await withLogs();
    await db().as(superAdmin, "delete from public.applications where id = $1", [app.id]);
    expect(await db().sys("select application_id from public.email_log")).toEqual([{ application_id: null }]);
  });

  it("switches the MFA rule", async () => {
    await db().as(superAdmin, "update public.settings set mfa_required = false");
    expect((await db().sys("select mfa_required from public.settings"))[0].mfa_required).toBe(false);
  });

  it("adds a member, changes a role, disables and removes a member", async () => {
    await db().as(superAdmin, "insert into public.staff (user_id, full_name, role, added_by) values ($1, 'নতুন সদস্য', 'examiner', auth.uid())", [USERS.newcomer]);
    await db().as(superAdmin, "update public.staff set role = 'admin' where user_id = $1", [USERS.newcomer]);
    await db().as(superAdmin, "update public.staff set is_active = false where user_id = $1", [USERS.newcomer]);
    await db().as(superAdmin, "delete from public.staff where user_id = $1", [USERS.newcomer]);
    expect(await db().sys("select * from public.staff where user_id = $1", [USERS.newcomer])).toEqual([]);
  });
});

describe("email_log rows written by staff", () => {
  it.each([
    ["super admin", superAdmin],
    ["admin", admin],
    ["examiner", examiner],
  ])("go in the writer's own name (%s)", async (_name, actor) => {
    const app = await withLogs();
    await db().as(actor, OWN_EMAIL_LOG, [app.id]);
    await db().refused(
      actor,
      `insert into public.email_log (application_id, to_email, kind, status, sent_by) values ($1, 'a@example.com', 'exam_schedule', 'sent', $2)`,
      [app.id, USERS.outsider],
      "42501",
    );
    await db().refused(
      actor,
      `insert into public.email_log (application_id, to_email, kind, status) values ($1, 'a@example.com', 'exam_schedule', 'sent')`,
      [app.id],
      "42501",
    );
  });

  it("cannot be changed or deleted by anyone through the API", async () => {
    await withLogs();
    await db().refused(superAdmin, "update public.email_log set status = 'failed'", [], "42501");
    await db().refused(superAdmin, "delete from public.email_log", [], "42501");
  });
});
