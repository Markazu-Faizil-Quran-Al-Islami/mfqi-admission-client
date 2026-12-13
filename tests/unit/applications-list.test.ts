// Phase 6: the list's filter, the CSV, the WhatsApp link and the emails staff may send again.
import { randomUUID } from "node:crypto";

import { describe, expect, it } from "vitest";

import { csvCell, csvColumns, toCsv } from "@/lib/admin/csv";
import { canSchedule, emailKindsFor } from "@/lib/admin/email-kinds";
import { initials } from "@/lib/admin/initials";
import { filterArg, hasFilters, listHref, matchOf, parseFilter } from "@/lib/admin/list-filter";
import { whatsappVars, whatsappWords } from "@/lib/admin/whatsapp-data";
import { form, messages } from "@/lib/content";
import { defaultTemplate, whatsappHref, whatsappText } from "@/lib/whatsapp";

const DEPT = randomUUID();

describe("parseFilter()", () => {
  it("keeps what parses and drops the rest", () => {
    const f = parseFilter({
      status: "pending",
      q: "  আব্দুল্লাহ ",
      department: DEPT.toUpperCase(),
      class: "not-a-uuid",
      type: "old",
      residency: "elsewhere",
      from: "২০২৭-০১-০১",
      to: "2027-13-45",
      published: "maybe",
      page: "৩",
      size: "50",
    });
    expect(f).toEqual({ status: "pending", q: "আব্দুল্লাহ", department: DEPT, type: "old", from: "2027-01-01", page: 3, size: 50 });
  });

  it("defaults to the first page of 25 and refuses other sizes", () => {
    expect(parseFilter({})).toEqual({ page: 1, size: 25 });
    expect(parseFilter({ size: "1000", page: "-2" })).toEqual({ page: 1, size: 25 });
    expect(parseFilter({ status: "anything" }).status).toBeUndefined();
  });

  it("takes the first of a repeated key and caps the search at 100 characters", () => {
    expect(parseFilter({ status: ["passed", "failed"], q: "ক".repeat(150) })).toMatchObject({ status: "passed", q: "ক".repeat(100) });
  });
});

describe("filterArg()", () => {
  it("escapes the search for ilike and gives its digits for the mobile", () => {
    expect(filterArg({ q: "০১৭১_%\\" })).toEqual({ q: "0171\\_\\%\\\\", q_digits: "0171" });
    expect(filterArg({ q: "MFQ-26" })).toEqual({ q: "MFQ-26" }); // two digits: not a mobile search
  });

  it("passes only the keys that are set, and only valid ids", () => {
    expect(filterArg({ status: "pending", page: 2, size: 50, ids: [DEPT, "x"] })).toEqual({ status: "pending", page: 2, size: 50, ids: [DEPT] });
  });
});

describe("links", () => {
  it("leaves out the defaults and a removed key", () => {
    const f = parseFilter({ status: "pending", q: "রহমান", page: "2" });
    expect(listHref(f)).toBe("/admin/applications?status=pending&q=%E0%A6%B0%E0%A6%B9%E0%A6%AE%E0%A6%BE%E0%A6%A8&page=2");
    expect(listHref(f, { status: undefined, page: undefined, q: undefined })).toBe("/admin/applications");
    expect(listHref(parseFilter({ size: "100" }), { page: 3 })).toBe("/admin/applications?page=3&size=100");
  });

  it("knows when a filter other than the tab is set", () => {
    expect(hasFilters(parseFilter({ status: "pending" }))).toBe(false);
    expect(hasFilters(parseFilter({ published: "yes" }))).toBe(true);
    expect(matchOf(parseFilter({ status: "failed", page: "4" }))).toEqual({ status: "failed" });
  });
});

describe("emailKindsFor()", () => {
  const at = "2027-01-09T03:00:00Z";
  it.each([
    ["pending", null, null, ["registration"]],
    ["exam_scheduled", null, at, ["exam_schedule", "registration"]],
    ["absent", null, at, ["absent_cancelled", "registration"]],
    ["passed", null, at, ["registration"]],
    ["passed", at, at, ["result_passed", "registration"]],
    ["failed", at, at, ["result_failed", "registration"]],
    ["admitted", at, at, ["admission_confirmed", "registration"]],
    ["cancelled", null, null, ["cancelled", "registration"]],
  ])("%s (published %s)", (status, published, examAt, kinds) => {
    expect(emailKindsFor({ status, result_published_at: published, exam_at: examAt })).toEqual(kinds);
  });

  it("schedules only pending and scheduled applications", () => {
    expect(["pending", "exam_scheduled", "passed", "absent"].map(canSchedule)).toEqual([true, true, false, false]);
  });
});

describe("the WhatsApp message", () => {
  const words = whatsappWords();
  const subject = {
    student_name: "আব্দুল্লাহ",
    reg_no: "MFQ-26-0007",
    exam_at: "2027-01-09T03:00:00Z",
    exam_venue: "মাদরাসা ভবন",
    marks_obtained: 80,
    total_marks: 100,
    assigned_class: "মিজান",
    admission_deadline: "2027-01-20",
    admission_no: null,
  };

  it("follows the status for the default template", () => {
    expect(defaultTemplate(words, "pending")).toBe("received");
    expect(defaultTemplate(words, "exam_scheduled")).toBe("exam");
    expect(defaultTemplate(words, "admitted")).toBe("admitted");
    expect(defaultTemplate(words, "unknown")).toBe("received");
  });

  it("fills the header and the template in Bengali, with no placeholder left", () => {
    const text = whatsappText(words, "passed", whatsappVars(subject), "০১৭৭৭-৭৫৪০১১");
    expect(text.startsWith("আসসালামু আলাইকুম।\nছাত্রের নাম: আব্দুল্লাহ\nনিবন্ধন নং: MFQ-26-0007\n\n")).toBe(true);
    expect(text).toContain("৮০");
    expect(text).toContain("মিজান");
    expect(text).toContain("২০ জানুয়ারি, ২০২৭");
    expect(text).not.toMatch(/\{[a-z_]+\}/);
  });

  it("prints the empty mark for a missing value", () => {
    expect(whatsappText(words, "admitted", whatsappVars(subject), "")).toContain(`দাখেলা নং: ${words.empty}`);
  });

  it("builds a wa.me link with the country code and the encoded text", () => {
    const href = whatsappHref("01712345678", words, "exam", whatsappVars(subject), "০১৭");
    expect(href.startsWith("https://wa.me/8801712345678?text=")).toBe(true);
    expect(decodeURIComponent(href.split("text=")[1])).toBe(whatsappText(words, "exam", whatsappVars(subject), "০১৭"));
  });

  it("knows every template of content/messages.json", () => {
    expect(words.templates.map((t) => t.key)).toEqual(Object.keys(messages.whatsapp.templates));
  });
});

describe("the CSV", () => {
  it("guards against formulas and quotes what needs it", () => {
    expect(csvCell("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    expect(csvCell("-1")).toBe("'-1");
    expect(csvCell('তিনি বললেন, "ভালো"')).toBe('"তিনি বললেন, ""ভালো"""');
    expect(csvCell(null)).toBe("");
    expect(csvCell("01712345678")).toBe("01712345678");
  });

  it("has a BOM, the form's labels and one line per row", () => {
    const csv = toCsv([
      {
        reg_no: "MFQ-26-0001",
        created_at: "2026-12-31T20:00:00Z",
        session_label: "২০২৭",
        status: "passed",
        admission_type: "old",
        residency: "residential",
        department: "কিতাব বিভাগ",
        class_level: "মিজান",
        student_name: "আব্দুল্লাহ",
        guardian_mobile: "01712345678",
        exam_at: "2027-01-09T03:00:00Z",
        access_token: "f".repeat(64),
        staff_note: "গোপন নোট",
      },
    ]);
    expect(csv.startsWith("﻿")).toBe(true);
    const [head, line] = csv.slice(1).trimEnd().split("\r\n");
    const labels = form.sections.flatMap((s) => s.fields).filter((f) => f.label && f.type !== "photo" && f.type !== "checkbox").map((f) => f.label);
    for (const l of labels) expect(head).toContain(l as string);
    expect(line).toContain("MFQ-26-0001,2027-01-01,২০২৭,উত্তীর্ণ,পুরাতন,আবাসিক,কিতাব বিভাগ,মিজান,আব্দুল্লাহ");
    expect(line).toContain("2027-01-09 09:00");
    expect(line).not.toContain("f".repeat(64));
    expect(line).not.toContain("গোপন নোট");
    // A label with a comma in it is quoted, so the header is compared whole.
    expect(head).toBe(csvColumns().map((c) => csvCell(c.label)).join(","));
  });
});

describe("initials()", () => {
  it("keeps a Bengali letter with its vowel sign whole", () => {
    expect(initials("আব্দুল্লাহ")).toBe("আ");
    expect(initials("  মুহাম্মাদ  হাসান")).toBe("মু");
  });
});
