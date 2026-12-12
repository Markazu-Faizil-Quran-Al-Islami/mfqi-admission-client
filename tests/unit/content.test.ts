import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { findTodos, findUnreviewed, findUnsuppliedPlaceholders } from "@/lib/content/audit";
import { checkContent, parseMode } from "@/lib/content/check";
import * as content from "@/lib/content";
import { suppliedAt } from "@/lib/content/placeholders";
import { FORM_COLUMNS, parseContent } from "@/lib/content/schemas";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the tests edit arbitrary JSON
type Json = any;

const ROOT = path.resolve(__dirname, "../..");
const CONTENT_DIR = path.join(ROOT, "content");

describe("the content loader", () => {
  it("loads and validates every content file", () => {
    expect(content.site.institution.phones).toEqual(["01777754011", "01612222026"]);
    expect(content.pledges.guardian.points).toHaveLength(5);
    expect(content.pledges.student.points).toHaveLength(7);
    expect(content.locations.divisions).toHaveLength(8);
    expect(content.form.sections.map((s) => s.id)).toEqual([
      "type",
      "student",
      "guardian",
      "permanent_address",
      "present_address",
      "education",
      "pledges",
    ]);
    expect(Object.keys(content.messages.emails)).toHaveLength(7);
    expect(content.applyPage.steps.items).toHaveLength(5);
    expect(Object.keys(content.home)).toEqual(["bn", "en", "ar"]);
    expect(content.homeData.nav).toHaveLength(8);
    expect(content.legalPages.terms_page.sections.length).toBeGreaterThan(0);
    expect(content.sampleDepartments.departments.length).toBeGreaterThan(0);
  });

  it("names the file and the key when a file is wrong", () => {
    const site = JSON.parse(readFileSync(path.join(CONTENT_DIR, "site.json"), "utf8"));
    delete site.institution.address_bn;
    expect(() => parseContent("site.json", site)).toThrow(/content\/site\.json[\s\S]*address_bn/);
  });
});

describe("the form and the database agree", () => {
  it("form.json asks for exactly the columns submit_application() stores", () => {
    const columns = content.form.sections.flatMap((s) => s.fields.map((f) => f.column));
    expect([...columns].sort()).toEqual([...FORM_COLUMNS].sort());
  });

  it("FORM_COLUMNS is the insert list of the latest submit_application() minus reg_no and session_label", () => {
    const dir = path.join(ROOT, "supabase/migrations");
    const sql = readdirSync(dir)
      .filter((f) => f.endsWith(".sql"))
      .sort()
      .map((f) => readFileSync(path.join(dir, f), "utf8"))
      .join("\n");
    const definitions = [
      ...sql.matchAll(
        /create (?:or replace )?function public\.submit_application[\s\S]*?insert into public\.applications as a \(([\s\S]*?)\)/g,
      ),
    ];
    expect(definitions.length).toBeGreaterThan(0);
    const inserted = definitions
      .at(-1)![1]
      .split(",")
      .map((c) => c.trim())
      .filter((c) => c && c !== "reg_no" && c !== "session_label");
    expect([...inserted].sort()).toEqual([...FORM_COLUMNS].sort());
  });
});

describe("the launch gate (content:check)", () => {
  it("passes in preview mode with the real content", () => {
    const report = checkContent(CONTENT_DIR, "preview");
    expect(report.errors).toEqual([]);
    expect(report.unsupplied).toEqual([]);
    expect(report.exitCode).toBe(0);
  });

  it("blocks production mode while TODO markers or unapproved texts remain", () => {
    const report = checkContent(CONTENT_DIR, "production");
    expect(report.todos.length + report.unreviewed.length).toBeGreaterThan(0);
    expect(report.exitCode).toBe(1);
  });

  it("reads CONTENT_MODE, defaulting to preview", () => {
    expect(parseMode(undefined)).toBe("preview");
    expect(parseMode("")).toBe("preview");
    expect(parseMode("production")).toBe("production");
    expect(() => parseMode("prod")).toThrow(/CONTENT_MODE/);
  });

  describe("with a broken copy of content/", () => {
    let dir: string;

    function brokenCopy(change: (dir: string) => void): string {
      dir = mkdtempSync(path.join(os.tmpdir(), "mfqi-content-"));
      cpSync(CONTENT_DIR, dir, { recursive: true });
      change(dir);
      return dir;
    }

    function editJson(dir: string, file: string, edit: (data: Json) => void): void {
      const p = path.join(dir, file);
      const data = JSON.parse(readFileSync(p, "utf8"));
      edit(data);
      writeFileSync(p, JSON.stringify(data));
    }

    afterEach(() => rmSync(dir, { recursive: true, force: true }));

    it.each([
      ["a missing key", "site.json", (d: Json) => delete d.institution.name_bn],
      ["a misspelled key", "form.json", (d: Json) => (d.sections[0].fields[0].requird = true)],
      ["a dropped pledge point", "pledges.json", (d: Json) => d.student.points.pop()],
      ["two pledge points merged", "pledges.json", (d: Json) => d.guardian.points.splice(1, 2, "x")],
      ["a district too few", "locations.json", (d: Json) => d.divisions[0].districts.pop()],
      ["a missing email", "messages.json", (d: Json) => delete d.emails.cancelled],
      ["a status without a default WhatsApp template", "messages.json", (d: Json) => (d.whatsapp.templates.absent.default_for = ["passed"])],
      ["an unknown form column", "form.json", (d: Json) => (d.sections[1].fields[0].column = "nid_no")],
      ["a link outside the site", "home/data.json", (d: Json) => (d.footer.system[0] = "https://example.com")],
      ["a dropped news item", "home/en.json", (d: Json) => d.news.items.pop()],
      ["a board year with a row too few", "home/ar.json", (d: Json) => d.board.years[0].rows.pop()],
      ["an HTML string where text runs belong", "home/bn.json", (d: Json) => (d.about.lead = "<strong>x</strong>")],
      ["day periods out of order", "site.json", (d: Json) => d.datetime.day_periods.reverse()],
    ])("fails on %s, in every mode", (_name, file, edit) => {
      const copy = brokenCopy((d) => editJson(d, file, edit));
      const report = checkContent(copy, "preview");
      expect(report.errors.join("\n")).toContain(`content/${file}`);
      expect(report.exitCode).toBe(1);
    });

    it("fails on a JSON file that has no schema", () => {
      const copy = brokenCopy((d) => writeFileSync(path.join(d, "pages", "extra.json"), "{}"));
      expect(checkContent(copy, "preview").errors).toContain(
        "content/pages/extra.json has no schema in src/lib/content/schemas.ts",
      );
    });

    it("fails on a file that is not valid JSON", () => {
      const copy = brokenCopy((d) => writeFileSync(path.join(d, "site.json"), "{ nope"));
      expect(checkContent(copy, "preview").errors[0]).toMatch(/content\/site\.json is not valid JSON/);
    });

    it("lists a placeholder the code does not supply", () => {
      const copy = brokenCopy((d) =>
        editJson(d, "messages.json", (m) => (m.emails.registration.body += " {fee_amount}")),
      );
      const report = checkContent(copy, "preview");
      expect(report.unsupplied).toEqual([
        { file: "messages.json", path: "emails.registration.body", text: "{fee_amount}" },
      ]);
    });

    it("passes production mode once every TODO is filled and every text approved", () => {
      const copy = brokenCopy((d) => {
        for (const file of readdirSync(d, { recursive: true, encoding: "utf8" })) {
          if (!file.endsWith(".json")) continue;
          const p = path.join(d, file);
          writeFileSync(
            p,
            readFileSync(p, "utf8")
              .replace(/\{\{TODO:[^}]*\}\}/g, "NONE")
              .replace(/"reviewed": false/g, '"reviewed": true'),
          );
        }
      });
      const report = checkContent(copy, "production");
      expect(report.errors).toEqual([]);
      expect(report.exitCode).toBe(0);
    });
  });
});

describe("the audit functions", () => {
  const data = {
    _note: "{{TODO: in a comment, ignored}} {ignored}",
    a: "Phone {{TODO: the phone}} and {{TODO: the email}}",
    page: { reviewed: false, title: "x", items: [{ reviewed: false }, { reviewed: true }] },
    reviewed: false,
    intro: { session_line: "শিক্ষাবর্ষ: {session_label}, {other}" },
  };

  it("finds every TODO marker, with its path, and skips the files' comments", () => {
    expect(findTodos("f.json", data)).toEqual([
      { file: "f.json", path: "a", text: "{{TODO: the phone}}" },
      { file: "f.json", path: "a", text: "{{TODO: the email}}" },
    ]);
  });

  it('finds every "reviewed": false, whole file or nested', () => {
    expect(findUnreviewed("f.json", data).map((f) => f.path)).toEqual([
      "(whole file)",
      "page",
      "page.items.0",
    ]);
  });

  it("does not mistake a TODO marker for a placeholder", () => {
    expect(findUnsuppliedPlaceholders("f.json", { a: "{{TODO: x}}" })).toEqual([]);
  });

  it("checks placeholders against what is supplied at that place", () => {
    expect(findUnsuppliedPlaceholders("pages/apply.json", data).map((f) => f.text)).toEqual([
      "{other}",
    ]);
    expect(suppliedAt("messages.json", "emails.exam_schedule.subject")).toEqual(
      new Set(["reg_no", "student_name", "exam_date", "admin_note"]),
    );
    expect(suppliedAt("messages.json", "emails.exam_schedule_x.subject")).toEqual(new Set());
  });
});
