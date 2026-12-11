// docs/05-DATABASE.md → "Status rules (enforced by a trigger, not only by the app)" and the
// checks tied to status. Every from → to pair is tried by a manager.
import { describe, expect, it } from "vitest";

import { STAFF_NAMES, USERS } from "./fixtures";
import { admin, requirementsOf, STATUSES, superAdmin, system, setupTestDb, type Status } from "./harness";

const db = setupTestDb();

/** docs/05-DATABASE.md, for a new (নতুন) student, by an admin. */
const ALLOWED: Record<Status, Status[]> = {
  pending: ["exam_scheduled", "cancelled"],
  exam_scheduled: ["absent", "passed", "failed", "cancelled"],
  passed: ["admitted", "failed", "cancelled"],
  failed: ["passed", "cancelled"],
  absent: ["pending"],
  cancelled: ["pending"],
  admitted: [],
};

const PAIRS = STATUSES.flatMap((from) =>
  STATUSES.filter((to) => to !== from).map((to) => [from, to, ALLOWED[from].includes(to)] as const),
);

function move(id: string, to: Status, actor = admin) {
  return db().as(actor, `update public.applications set ${requirementsOf(to)}, status = $2 where id = $1`, [id, to]);
}

describe("every status change, by an admin, for a new student", () => {
  it("covers all 42 pairs", () => {
    expect(PAIRS).toHaveLength(42);
  });

  it.each(PAIRS)("%s → %s: allowed = %s", async (from, to, allowed) => {
    await db().openRegistration();
    const app = await db().applicationIn(from);
    if (allowed) {
      await move(app.id, to);
      expect((await db().application(app.id)).status).toBe(to);
    } else {
      const err = await db().refused(admin, `update public.applications set ${requirementsOf(to)}, status = $2 where id = $1`, [app.id, to], "23514");
      expect(err.message).toBe(`status cannot go from ${from} to ${to}`);
      expect((await db().application(app.id)).status).toBe(from);
    }
  });
});

describe("old (পুরাতন) students", () => {
  it.each(["pending", "exam_scheduled"] as const)("can be enrolled from %s without the exam", async (from) => {
    await db().openRegistration();
    const app = await db().applicationIn(from, { admission_type: "old" });
    await move(app.id, "admitted");
    expect((await db().application(app.id)).status).toBe("admitted");
  });

  it("a new student cannot", async () => {
    await db().openRegistration();
    const app = await db().applicationIn("pending", { admission_type: "new" });
    await db().refused(admin, `update public.applications set ${requirementsOf("admitted")}, status = 'admitted' where id = $1`, [app.id], "23514");
  });
});

describe("an enrolled (admitted) student", () => {
  it("can be cancelled by a super admin only", async () => {
    await db().openRegistration();
    const app = await db().applicationIn("admitted");
    await db().refused(admin, "update public.applications set status = 'cancelled', cancel_reason = 'x' where id = $1", [app.id], "23514");
    await move(app.id, "cancelled", superAdmin);
    expect((await db().application(app.id)).status).toBe("cancelled");
  });
});

describe("rescheduling", () => {
  it("keeps the status and logs the new exam time, not a status change", async () => {
    await db().openRegistration();
    const app = await db().applicationIn("exam_scheduled");
    const before = (await db().auditRows("exam_scheduled")).length;
    const statusChangesBefore = (await db().auditRows("status_changed")).length;
    await db().as(admin, "update public.applications set exam_at = '2027-02-01 04:00+00' where id = $1", [app.id]);
    const row = await db().application(app.id);
    expect(row.status).toBe("exam_scheduled");
    expect((await db().auditRows("exam_scheduled")).length).toBe(before + 1);
    expect((await db().auditRows("exam_scheduled")).at(-1)?.actor_name).toBe(STAFF_NAMES.admin);
    expect((await db().auditRows("status_changed")).length).toBe(statusChangesBefore);
  });
});

describe("checks tied to status (hold even without a session)", () => {
  it.each([
    ["exam_scheduled without an exam time", "status = 'exam_scheduled'", "applications_exam_needs_date"],
    ["passed without marks", "status = 'passed', admission_deadline = '2027-01-20'", "applications_result_needs_marks"],
    ["failed without marks", "status = 'failed'", "applications_result_needs_marks"],
    ["passed without a last date to enrol", "status = 'passed', marks_obtained = 80, total_marks = 100", "applications_passed_needs_deadline"],
    ["admitted without a দাখেলা নং", "status = 'admitted'", "applications_admitted_needs_no"],
    ["marks above the total", "marks_obtained = 101, total_marks = 100", "applications_marks_range"],
    ["negative marks", "marks_obtained = -1, total_marks = 100", "applications_marks_range"],
    ["marks without a total", "marks_obtained = 50", "applications_marks_range"],
  ])("refuses %s", async (_name, set, constraint) => {
    await db().openRegistration();
    const app = await db().submit();
    const err = await db().refused(system, `update public.applications set ${set} where id = $1`, [app.id], "23514");
    expect(err.message).toContain(constraint);
  });
});

describe("columns nobody changes after submission", () => {
  it.each([
    ["id", "id = gen_random_uuid()"],
    ["reg_no", "reg_no = 'MFQ-99-9999'"],
    ["access_token", "access_token = repeat('a', 64)"],
    ["session_label", "session_label = 'other'"],
    ["created_at", "created_at = now() - interval '1 day'"],
  ])("%s: refused for a super admin and for the system", async (_name, set) => {
    await db().openRegistration();
    const app = await db().submit();
    for (const actor of [superAdmin, system]) {
      const err = await db().refused(actor, `update public.applications set ${set} where id = $1`, [app.id], "42501");
      expect(err.message).toBe("this column cannot be changed");
    }
  });
});

describe("changes without a staff session (a migration, the SQL editor)", () => {
  it("skip the status rules but are still logged, as 'system'", async () => {
    await db().openRegistration();
    const app = await db().applicationIn("admitted");
    await db().sys("update public.applications set status = 'pending' where id = $1", [app.id]);
    const rows = await db().auditRows("status_changed");
    expect(rows.at(-1)).toMatchObject({
      user_id: null,
      actor_name: "system",
      application_id: app.id,
      detail: { reg_no: app.reg_no, from: "admitted", to: "pending" },
    });
  });
});

describe("the audit trail of a staff change", () => {
  it("records who changed the status, from what to what, with no personal data", async () => {
    await db().openRegistration();
    const app = await db().submit();
    await move(app.id, "exam_scheduled");
    const [status] = await db().auditRows("status_changed");
    expect(status).toMatchObject({
      user_id: USERS.admin,
      actor_name: STAFF_NAMES.admin,
      application_id: app.id,
      detail: { reg_no: app.reg_no, from: "pending", to: "exam_scheduled" },
    });
    const [exam] = await db().auditRows("exam_scheduled");
    expect(Object.keys(exam.detail as object).sort()).toEqual(["exam_at", "reg_no"]);
  });

  it("logs saved and published results and note changes", async () => {
    await db().openRegistration();
    const app = await db().applicationIn("exam_scheduled");
    await move(app.id, "passed");
    await db().as(admin, "update public.applications set result_published_at = now() where id = $1", [app.id]);
    await db().as(admin, "update public.applications set staff_note = 'ফোনে কথা হয়েছে' where id = $1", [app.id]);
    expect((await db().auditRows("result_saved"))[0].detail).toEqual({ reg_no: app.reg_no, marks: 80, total: 100 });
    expect((await db().auditRows("result_published"))[0].detail).toEqual({ reg_no: app.reg_no });
    // The note's text never goes into the log.
    expect((await db().auditRows("note_changed"))[0].detail).toEqual({ reg_no: app.reg_no });
  });

  it("keeps updated_at current", async () => {
    await db().openRegistration();
    const app = await db().submit();
    await db().sys("update public.applications set updated_at = '2000-01-01' where id = $1", [app.id]);
    expect(((await db().application(app.id)).updated_at as Date).getFullYear()).toBeGreaterThan(2000);
  });
});
