import { describe, expect, it } from "vitest";

import { renderApplicationPdf } from "@/lib/pdf/application";
import { renderResultPdf } from "@/lib/pdf/result";

import { passedApplication, sampleApplication } from "../fixtures/application";

const phones = "০১৭৭৭-৭৫৪০১১, ০১৬১২-২২২০২৬";
const pages = (b: Buffer) => b.toString("latin1").match(/\/Type \/Page\b/g)?.length ?? 0;
const fonts = (b: Buffer) => [...b.toString("latin1").matchAll(/\/BaseFont \/(?:[A-Z]{6}\+)?([\w-]+)/g)].map((m) => m[1]);

// A 1x1 JPEG, the only kind of photo the form accepts.
const JPEG = Buffer.from(
  "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==",
  "base64",
);

describe("the application PDF", () => {
  it("is an A4 PDF with the Bengali, Arabic and Latin fonts embedded", async () => {
    const pdf = await renderApplicationPdf(sampleApplication, { photo: null, phones });
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    expect(pdf.toString("latin1")).toContain("/MediaBox [0 0 595.28 841.89]");
    expect(pages(pdf)).toBeGreaterThanOrEqual(1);
    expect(pages(pdf)).toBeLessThanOrEqual(2);
    const used = fonts(pdf);
    expect(used).toEqual(expect.arrayContaining(["NotoSansBengali-Regular", "NotoSansBengali-Bold", "Amiri-Regular", "Helvetica-Bold"]));
  });

  it("takes the photo, and a photo it cannot read leaves the empty box", async () => {
    const withPhoto = await renderApplicationPdf(sampleApplication, { photo: JPEG, phones });
    expect(withPhoto.toString("latin1")).toContain("/Subtype /Image");
    const broken = await renderApplicationPdf(sampleApplication, { photo: Buffer.from("not a jpeg"), phones });
    expect(broken.subarray(0, 5).toString()).toBe("%PDF-");
  });

  it("wraps very long answers onto more pages instead of off the page", async () => {
    const long = "দীর্ঘ ঠিকানা, বাড়ি নং ১২৩, সড়ক নং ৪৫, ".repeat(12);
    const pdf = await renderApplicationPdf(
      { ...sampleApplication, perm_address: long, pres_address: long, prev_institution_address: long, last_exam_result: long },
      { photo: null, phones },
    );
    expect(pages(pdf)).toBeGreaterThanOrEqual(2);
    expect(pages(pdf)).toBeLessThanOrEqual(4);
  });

  it("prints a minimal application (optional answers empty)", async () => {
    const pdf = await renderApplicationPdf(
      { ...sampleApplication, birth_reg_no: null, father_occupation: null, mother_occupation: null, prev_institution: null, prev_institution_address: null, last_class_studied: null, last_exam_result: null },
      { photo: null, phones },
    );
    expect(pages(pdf)).toBeGreaterThanOrEqual(1);
  });
});

describe("the result sheet", () => {
  it("is one A4 page for a pass and for a fail", async () => {
    const pass = await renderResultPdf(passedApplication, { photo: null, phones });
    const fail = await renderResultPdf({ ...passedApplication, status: "failed", assigned_class: null, admission_deadline: null }, { photo: null, phones });
    for (const pdf of [pass, fail]) {
      expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
      expect(pages(pdf)).toBe(1);
    }
    // The pass sheet carries the list of what to bring; the fail sheet does not.
    expect(pass.length).toBeGreaterThan(fail.length);
  });
});
