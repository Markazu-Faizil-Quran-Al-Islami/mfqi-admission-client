import { describe, expect, it } from "vitest";

import { messages } from "@/lib/content";
import { buildEmail, type EmailKind, pdfUrl, rowCount } from "@/lib/mail/emails";
import { escapeHtml } from "@/lib/mail/template";

import { passedApplication, sampleApplication } from "../fixtures/application";

const KINDS = Object.keys(messages.emails) as EmailKind[];
const phones = "০১৭৭৭-৭৫৪০১১, ০১৬১২-২২২০২৬";
const full = { ...passedApplication, admission_no: "১২৩৪", cancel_reason: "একই ছাত্রের দুটি আবেদন" };

describe("the seven emails", () => {
  it("are all seven of docs/03", () => {
    expect(KINDS.sort()).toEqual(
      ["absent_cancelled", "admission_confirmed", "cancelled", "exam_schedule", "registration", "result_failed", "result_passed"],
    );
  });

  it.each(KINDS)("%s: subject ends with the registration number, nothing left unfilled", (kind) => {
    const e = buildEmail(kind, full, { phones, note: "নোট" });
    expect(e.subject.endsWith(full.reg_no)).toBe(true);
    for (const out of [e.subject, e.html, e.text]) expect(out).not.toMatch(/\{[a-z_]+\}/);
    expect(e.text).toContain(messages.greeting);
    expect(e.text).toContain(messages.signature);
    expect(e.html).toContain('<html lang="bn">');
    expect(e.html).not.toMatch(/<style|<link|<script/); // inline styles only
  });

  it.each(KINDS)("%s: one value for every row label in content", (kind) => {
    expect(rowCount(kind, full)).toBe(messages.emails[kind].rows?.length ?? 0);
  });

  it("links the button to the PDF by the access token, and attaches the right PDF", () => {
    const reg = buildEmail("registration", sampleApplication, { phones });
    expect(reg.attachment).toBe("application_pdf");
    expect(reg.html).toContain(escapeHtml(pdfUrl("application_pdf", sampleApplication.access_token)));
    const pass = buildEmail("result_passed", passedApplication, { phones });
    expect(pass.attachment).toBe("result_pdf");
    expect(pass.text).toContain(`/api/pdf/result/${passedApplication.access_token}`);
    expect(buildEmail("cancelled", full, { phones }).attachment).toBeNull();
  });

  it("escapes what the family typed", () => {
    const e = buildEmail("registration", { ...sampleApplication, student_name: '<img src=x onerror="alert(1)">' }, { phones });
    expect(e.html).not.toContain("<img");
    expect(e.html).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
  });

  it("shows the office's note only when there is one", () => {
    const withNote = buildEmail("exam_schedule", full, { phones, note: "সকাল ৮টার মধ্যে আসুন" });
    expect(withNote.text).toContain("সকাল ৮টার মধ্যে আসুন");
    const without = buildEmail("exam_schedule", full, { phones, note: "  " });
    expect(without.text.split("\n").filter((l) => l === "—")).toHaveLength(1); // only the footer rule
  });

  it("puts Bengali dates and marks in the rows", () => {
    const e = buildEmail("result_passed", passedApplication, { phones });
    expect(e.text).toContain("৮২ / ১০০");
    expect(e.text).toContain("২০ জানুয়ারি, ২০২৭");
  });
});
