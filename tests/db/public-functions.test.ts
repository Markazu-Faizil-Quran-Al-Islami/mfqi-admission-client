// docs/05-DATABASE.md → "Functions": public_config, application_status_lookup,
// application_by_token. docs/06-SECURITY.md → "Guessing other people's data".
import { describe, expect, it } from "vitest";

import { CLASSES, DEPARTMENTS } from "./fixtures";
import { service, setupTestDb } from "./harness";

const db = setupTestDb();

async function lookup(reg: string, mobile: string) {
  const [row] = await db().as(service, "select public.application_status_lookup($1, $2) as r", [reg, mobile]);
  return row.r as Record<string, unknown> | null;
}

async function byToken(token: string) {
  const [row] = await db().as(service, "select public.application_by_token($1) as r", [token]);
  return row.r as Record<string, unknown> | null;
}

describe("public_config()", () => {
  it("gives the registration state, message, phones, session and only active departments and classes, in order", async () => {
    const [row] = await db().as(service, "select public.public_config() as c");
    expect(row.c).toEqual({
      registration_open: false,
      closed_message: expect.any(String),
      contact_phones: ["01777754011", "01612222026"],
      session_label: "{{TODO: academic year}}",
      departments: [
        { id: DEPARTMENTS.hifz, name: "হিফজ বিভাগ", classes: [{ id: CLASSES.hifz, name: "হিফজ" }] },
        {
          id: DEPARTMENTS.kitab,
          name: "কিতাব বিভাগ",
          classes: [
            { id: CLASSES.ibtedayi, name: "ইবতেদায়ী" },
            { id: CLASSES.kafiya, name: "কাফিয়া" },
          ],
        },
        { id: DEPARTMENTS.nazera, name: "নাজেরা বিভাগ", classes: [] },
      ],
    });
  });

  it("follows the settings", async () => {
    await db().openRegistration("১৪৪৮");
    const [row] = await db().as(service, "select public.public_config() as c");
    expect(row.c).toMatchObject({ registration_open: true, session_label: "১৪৪৮" });
  });
});

describe("application_status_lookup(reg_no, mobile)", () => {
  it("needs the registration number and the guardian's or the WhatsApp mobile", async () => {
    await db().openRegistration();
    const app = await db().submit({ guardian_mobile: "01712345678", whatsapp: "01812345678" });
    expect((await lookup(app.reg_no, "01712345678"))?.reg_no).toBe(app.reg_no);
    expect((await lookup(app.reg_no, "01812345678"))?.reg_no).toBe(app.reg_no);
    expect((await lookup(app.reg_no.toLowerCase(), "01712345678"))?.reg_no).toBe(app.reg_no);
  });

  it("gives nothing for a wrong pair, whichever part is wrong", async () => {
    await db().openRegistration();
    const app = await db().submit({ guardian_mobile: "01712345678", whatsapp: "01812345678" });
    const other = await db().submit({ guardian_mobile: "01912345678", whatsapp: "01912345678" });
    expect(await lookup(app.reg_no, "01912345678")).toBeNull();
    expect(await lookup(other.reg_no, "01712345678")).toBeNull();
    expect(await lookup("MFQ-00-0000", "01712345678")).toBeNull();
    expect(await lookup(app.reg_no, "")).toBeNull();
  });

  it("hides a saved result until it is published", async () => {
    await db().openRegistration();
    const app = await db().applicationIn("passed", { guardian_mobile: "01712345678" });
    await db().sys("update public.applications set assigned_class_id = $2 where id = $1", [app.id, CLASSES.kafiya]);

    const before = await lookup(app.reg_no, "01712345678");
    expect(before).toMatchObject({
      status: "exam_done",
      result_published: false,
      marks_obtained: null,
      total_marks: null,
      assigned_class: null,
      admission_deadline: null,
    });

    await db().sys("update public.applications set result_published_at = now() where id = $1", [app.id]);
    const after = await lookup(app.reg_no, "01712345678");
    expect(after).toMatchObject({
      status: "passed",
      result_published: true,
      marks_obtained: 80,
      total_marks: 100,
      assigned_class: "কাফিয়া",
      admission_deadline: "2027-01-20",
    });
  });

  it("hides a failed result the same way", async () => {
    await db().openRegistration();
    const app = await db().applicationIn("failed", { guardian_mobile: "01712345678" });
    expect((await lookup(app.reg_no, "01712345678"))?.status).toBe("exam_done");
  });

  it("shows the exam date and the department and class names", async () => {
    await db().openRegistration();
    const app = await db().applicationIn("exam_scheduled", { guardian_mobile: "01712345678" });
    expect(await lookup(app.reg_no, "01712345678")).toMatchObject({
      status: "exam_scheduled",
      department: "কিতাব বিভাগ",
      class_level: "ইবতেদায়ী",
      exam_at: expect.stringMatching(/^2027-01-09/),
    });
  });
});

describe("application_by_token(token)", () => {
  it("opens one application with its department and class names", async () => {
    await db().openRegistration();
    const app = await db().submit();
    const row = await byToken(app.access_token);
    expect(row).toMatchObject({
      id: app.id,
      reg_no: app.reg_no,
      department: "কিতাব বিভাগ",
      class_level: "ইবতেদায়ী",
      assigned_class: null,
    });
  });

  it("opens an application without a class too (a department without classes)", async () => {
    await db().openRegistration();
    const app = await db().submit({ department_id: DEPARTMENTS.nazera, class_level_id: null });
    expect(await byToken(app.access_token)).toMatchObject({ department: "নাজেরা বিভাগ", class_level: null });
    const row = await db().application(app.id);
    expect(await lookup(app.reg_no, row.guardian_mobile as string)).toMatchObject({
      department: "নাজেরা বিভাগ",
      class_level: null,
    });
  });

  it("gives nothing for a wrong, shortened or empty token", async () => {
    await db().openRegistration();
    const app = await db().submit();
    expect(await byToken("0".repeat(64))).toBeNull();
    expect(await byToken(app.access_token.slice(0, 63))).toBeNull();
    expect(await byToken(app.reg_no)).toBeNull();
    expect(await byToken("")).toBeNull();
  });
});
