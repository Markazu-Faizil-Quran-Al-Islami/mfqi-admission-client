// docs/05-DATABASE.md → "Functions" (submit_application) and the registration numbers;
// docs/06-SECURITY.md → "Forged fields", "Duplicates", "Registration closed".
import { describe, expect, it } from "vitest";

import { CLASSES, DEPARTMENTS, testId } from "./fixtures";
import { service, setupTestDb, validApplication } from "./harness";

const db = setupTestDb();

const YY = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", year: "2-digit" }).format(new Date());

function submitAsServer(payload: Record<string, unknown>) {
  return db().as(service, "select * from public.submit_application($1::jsonb)", [JSON.stringify(payload)]);
}

describe("registration open or closed", () => {
  it("starts closed, as the migration leaves it", async () => {
    const [settings] = await db().sys("select registration_open, mfa_required from public.settings");
    expect(settings).toEqual({ registration_open: false, mfa_required: true });
  });

  it("refuses an application while registration is closed", async () => {
    const err = await db().refused(service, "select * from public.submit_application($1::jsonb)", [
      JSON.stringify(validApplication()),
    ]);
    expect(err.message).toBe("registration_closed");
    expect(await db().sys("select * from public.applications")).toEqual([]);
  });

  it("accepts it once registration is open, with the session label from settings", async () => {
    await db().openRegistration("১৪৪৮-১৪৪৯");
    const app = await db().submit();
    const row = await db().application(app.id);
    expect(row.session_label).toBe("১৪৪৮-১৪৪৯");
    expect(row.status).toBe("pending");
  });
});

describe("department and class", () => {
  it.each([
    ["a hidden class", DEPARTMENTS.kitab, CLASSES.kitabHidden],
    ["a class of another department", DEPARTMENTS.hifz, CLASSES.ibtedayi],
    ["an active class of a hidden department", DEPARTMENTS.hidden, CLASSES.inHiddenDept],
    ["a class that does not exist", DEPARTMENTS.kitab, testId(2, 255)],
  ])("refuses %s", async (_name, department_id, class_level_id) => {
    await db().openRegistration();
    const err = await db().refused(service, "select * from public.submit_application($1::jsonb)", [
      JSON.stringify(validApplication({ department_id, class_level_id })),
    ]);
    expect(err.message).toBe("invalid_class");
  });

  it.each([
    ["a class for a department without classes", DEPARTMENTS.nazera, CLASSES.ibtedayi],
    ["a department that does not exist", testId(1, 255), null],
    ["a hidden department without a class", DEPARTMENTS.hidden, null],
  ])("refuses %s", async (_name, department_id, class_level_id) => {
    await db().openRegistration();
    const err = await db().refused(service, "select * from public.submit_application($1::jsonb)", [
      JSON.stringify(validApplication({ department_id, class_level_id })),
    ]);
    expect(err.message).toBe("invalid_class");
  });

  it("refuses a missing class when the department has active classes", async () => {
    await db().openRegistration();
    const err = await db().refused(service, "select * from public.submit_application($1::jsonb)", [
      JSON.stringify(validApplication({ department_id: DEPARTMENTS.kitab, class_level_id: null })),
    ]);
    expect(err.message).toBe("class_required");
  });

  it("accepts a department without classes with the class left empty", async () => {
    await db().openRegistration();
    const app = await db().submit({ department_id: DEPARTMENTS.nazera, class_level_id: null });
    const row = await db().application(app.id);
    expect([row.department_id, row.class_level_id]).toEqual([DEPARTMENTS.nazera, null]);
  });
});

describe("registration numbers", () => {
  it("run MFQ-YY-0001, 0002, 0003 in the Dhaka year, with no gaps", async () => {
    await db().openRegistration();
    const regs = [];
    for (let i = 0; i < 3; i++) regs.push((await db().submit()).reg_no);
    expect(regs).toEqual([`MFQ-${YY}-0001`, `MFQ-${YY}-0002`, `MFQ-${YY}-0003`]);
  });

  it("a refused application does not use up a number", async () => {
    await db().openRegistration();
    const first = validApplication();
    await db().submit(first);
    await db().refused(service, "select * from public.submit_application($1::jsonb)", [JSON.stringify(first)], "23505");
    await db().refused(service, "select * from public.submit_application($1::jsonb)", [
      JSON.stringify(validApplication({ guardian_mobile: "12345" })),
    ], "23514");
    expect((await db().submit()).reg_no).toBe(`MFQ-${YY}-0002`);
  });

  it("continue from the counter (a fifth number of the year is 0005)", async () => {
    await db().openRegistration();
    await db().sys("insert into public.reg_counters (yy, last_no) values ($1, 4)", [Number(YY)]);
    expect((await db().submit()).reg_no).toBe(`MFQ-${YY}-0005`);
  });
});

describe("what is stored", () => {
  it("returns the id, the registration number and a 64-character hex access token", async () => {
    await db().openRegistration();
    const app = await db().submit();
    expect(app.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(app.access_token).toMatch(/^[0-9a-f]{64}$/);
    const other = await db().submit();
    expect(other.access_token).not.toBe(app.access_token);
  });

  it("ignores status, marks, registration number and office fields sent from outside", async () => {
    await db().openRegistration("real session");
    const forged = validApplication({
      reg_no: "MFQ-00-9999",
      access_token: "f".repeat(64),
      session_label: "forged session",
      status: "admitted",
      marks_obtained: 100,
      total_marks: 100,
      result_published_at: "2026-01-01T00:00:00Z",
      admission_no: "D-1",
      staff_note: "forged",
      exam_at: "2026-01-01T00:00:00Z",
      created_at: "2000-01-01T00:00:00Z",
    });
    const app = await submitAsServer(forged);
    const row = await db().application(app[0].id as string);
    expect(row.reg_no).toBe(`MFQ-${YY}-0001`);
    expect(row.access_token).not.toBe("f".repeat(64));
    expect(row.session_label).toBe("real session");
    expect(row.status).toBe("pending");
    for (const col of ["marks_obtained", "total_marks", "result_published_at", "admission_no", "staff_note", "exam_at"]) {
      expect(row[col], col).toBeNull();
    }
    expect((row.created_at as Date).getFullYear()).toBeGreaterThan(2000);
  });

  it("stores the email in lower case", async () => {
    await db().openRegistration();
    const app = await db().submit({ email: "Guardian@Example.COM" });
    expect((await db().application(app.id)).email).toBe("guardian@example.com");
  });

  it.each([
    ["a mobile number not in the 01XXXXXXXXX form", { guardian_mobile: "+8801712345678" }],
    ["a WhatsApp number not in the 01XXXXXXXXX form", { whatsapp: "০১৭১২৩৪৫৬৭৮" }],
    ["a pledge not accepted", { student_pledge: false }],
    ["the other pledge not accepted", { guardian_pledge: false }],
    ["an invalid email", { email: "not-an-email" }],
    ["a birth registration number with letters", { birth_reg_no: "ABC1234567" }],
    ["a name over 120 characters", { student_name: "ক".repeat(121) }],
    ["an empty name", { student_name: "" }],
  ])("refuses %s (the database repeats the important checks)", async (_name, override) => {
    await db().openRegistration();
    await db().refused(service, "select * from public.submit_application($1::jsonb)", [
      JSON.stringify(validApplication(override)),
    ], "23514");
  });

  it("refuses an application without a required field", async () => {
    await db().openRegistration();
    const payload = validApplication();
    delete payload.father_name;
    await db().refused(service, "select * from public.submit_application($1::jsonb)", [JSON.stringify(payload)], "23502");
  });

  it("logs the submission as the applicant, with the registration number and nothing personal", async () => {
    await db().openRegistration();
    const app = await db().submit();
    const rows = await db().auditRows("application_submitted");
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      user_id: null,
      actor_name: "applicant",
      application_id: app.id,
      detail: { reg_no: app.reg_no },
    });
  });
});

describe("one live application per student per session", () => {
  it("refuses the same name, date of birth and guardian mobile in the same session", async () => {
    await db().openRegistration();
    const payload = validApplication();
    await db().submit(payload);
    await db().refused(service, "select * from public.submit_application($1::jsonb)", [
      JSON.stringify({ ...payload, email: "other@example.com", class_level_id: CLASSES.kafiya }),
    ], "23505");
  });

  it("accepts a sibling (different name) with the same guardian mobile", async () => {
    await db().openRegistration();
    await db().submit({ student_name: "প্রথম ভাই" });
    await expect(db().submit({ student_name: "দ্বিতীয় ভাই" })).resolves.toBeDefined();
  });

  it.each(["cancelled", "absent"] as const)("accepts a new application once the earlier one is %s", async (status) => {
    await db().openRegistration();
    const payload = validApplication();
    await db().applicationIn(status, payload);
    await expect(db().submit(payload)).resolves.toBeDefined();
  });

  it("accepts the same student again in a new session", async () => {
    await db().openRegistration("session one");
    const payload = validApplication();
    await db().submit(payload);
    await db().openRegistration("session two");
    await expect(db().submit(payload)).resolves.toBeDefined();
  });
});
