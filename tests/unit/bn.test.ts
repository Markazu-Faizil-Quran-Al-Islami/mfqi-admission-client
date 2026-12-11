import { describe, expect, it } from "vitest";

import {
  formatDate,
  formatDateTime,
  formatExamDate,
  normalizeMobile,
  toBn,
  toEn,
  weekStart,
} from "@/lib/bn";

describe("toBn", () => {
  it("turns Latin digits into Bengali digits", () => {
    expect(toBn("0123456789")).toBe("০১২৩৪৫৬৭৮৯");
    expect(toBn(2026)).toBe("২০২৬");
    expect(toBn(0)).toBe("০");
  });

  it("adds no thousands separators, so phone numbers stay whole", () => {
    expect(toBn(1234567)).toBe("১২৩৪৫৬৭");
    expect(toBn("01777754011")).toBe("০১৭৭৭৭৫৪০১১");
  });

  it("leaves everything else alone", () => {
    expect(toBn("MFQ-26-0001")).toBe("MFQ-২৬-০০০১");
    expect(toBn("৯৯.৫ / 100")).toBe("৯৯.৫ / ১০০");
    expect(toBn("")).toBe("");
  });
});

describe("toEn", () => {
  it("turns Bengali digits into Latin digits", () => {
    expect(toEn("০১২৩৪৫৬৭৮৯")).toBe("0123456789");
    expect(toEn("০১৭১২-৩৪৫৬৭৮")).toBe("01712-345678");
  });

  it("also accepts Arabic-Indic and Persian digits", () => {
    expect(toEn("٠١٢٣٤٥٦٧٨٩")).toBe("0123456789");
    expect(toEn("۰۱۲۳۴۵۶۷۸۹")).toBe("0123456789");
  });

  it("is the inverse of toBn", () => {
    expect(toEn(toBn("MFQ-26-0042"))).toBe("MFQ-26-0042");
  });
});

describe("formatDate", () => {
  it("writes the day, the Bengali month and the year", () => {
    expect(formatDate("2026-12-12T03:00:00Z")).toBe("১২ ডিসেম্বর, ২০২৬");
  });

  it("uses Asia/Dhaka: 19:00 UTC on 31 December is already 1 January in Dhaka", () => {
    expect(formatDate("2026-12-31T19:00:00Z")).toBe("১ জানুয়ারি, ২০২৭");
    expect(formatDate(new Date("2026-12-31T17:59:59Z"))).toBe("৩১ ডিসেম্বর, ২০২৬");
  });

  it("shows a calendar date (a date column) as written, never moved by a time zone", () => {
    expect(formatDate("2015-01-01")).toBe("১ জানুয়ারি, ২০১৫");
    expect(formatDate("2016-02-29")).toBe("২৯ ফেব্রুয়ারি, ২০১৬");
  });

  it("refuses a date that does not exist", () => {
    expect(() => formatDate("2026-02-30")).toThrow(RangeError);
    expect(() => formatDate("not a date")).toThrow(RangeError);
    expect(() => formatDate(new Date(Number.NaN))).toThrow(RangeError);
  });
});

describe("formatDateTime", () => {
  it("adds the part of the day and a 12-hour Bengali clock (approved format)", () => {
    // 03:00 UTC = 09:00 in Dhaka
    expect(formatDateTime("2026-12-12T03:00:00Z")).toBe("১২ ডিসেম্বর, ২০২৬, সকাল ৯:০০");
  });

  it.each([
    ["2026-12-11T18:00:00Z", "রাত ১২:০০"], // 00:00
    ["2026-12-11T21:59:00Z", "রাত ৩:৫৯"], // 03:59
    ["2026-12-11T22:00:00Z", "ভোর ৪:০০"], // 04:00
    ["2026-12-12T00:00:00Z", "সকাল ৬:০০"], // 06:00
    ["2026-12-12T05:59:00Z", "সকাল ১১:৫৯"], // 11:59
    ["2026-12-12T06:00:00Z", "দুপুর ১২:০০"], // 12:00
    ["2026-12-12T08:30:00Z", "দুপুর ২:৩০"], // 14:30
    ["2026-12-12T09:00:00Z", "বিকাল ৩:০০"], // 15:00
    ["2026-12-12T12:00:00Z", "সন্ধ্যা ৬:০০"], // 18:00
    ["2026-12-12T14:00:00Z", "রাত ৮:০০"], // 20:00
    ["2026-12-12T17:59:00Z", "রাত ১১:৫৯"], // 23:59
  ])("%s → %s", (iso, time) => {
    expect(formatDateTime(iso).endsWith(`, ${time}`)).toBe(true);
  });

  it("refuses a calendar date, which has no time to show", () => {
    expect(() => formatDateTime("2026-12-12")).toThrow(RangeError);
  });
});

describe("formatExamDate", () => {
  it("adds the weekday", () => {
    expect(formatExamDate("2026-12-12T03:00:00Z")).toBe("শনিবার, ১২ ডিসেম্বর, ২০২৬, সকাল ৯:০০");
  });

  it("names the Dhaka weekday, not the UTC one", () => {
    // Friday 20:00 UTC is Saturday 02:00 in Dhaka
    expect(formatExamDate("2026-12-11T20:00:00Z")).toBe("শনিবার, ১২ ডিসেম্বর, ২০২৬, রাত ২:০০");
  });
});

describe("normalizeMobile", () => {
  it.each([
    ["01712345678", "01712345678"],
    ["০১৭১২৩৪৫৬৭৮", "01712345678"],
    ["+8801712345678", "01712345678"],
    ["8801712345678", "01712345678"],
    ["+880 1712-345678", "01712345678"],
    ["017 1234 5678", "01712345678"],
    ["(০১৭১২) ৩৪৫-৬৭৮", "01712345678"],
    ["1712345678", "01712345678"],
    ["01312345678", "01312345678"],
    ["01912345678", "01912345678"],
  ])("%s → %s", (input, stored) => {
    expect(normalizeMobile(input)).toBe(stored);
  });

  it.each([
    "",
    "0171234567", // 10 digits
    "017123456789", // 12 digits
    "01212345678", // 012 is not a mobile prefix
    "01012345678",
    "02712345678",
    "+8811712345678",
    "88001712345678",
    "0171234567a",
    "abc",
    "+",
  ])("refuses %j", (input) => {
    expect(normalizeMobile(input)).toBeNull();
  });
});

describe("weekStart", () => {
  const SATURDAY_DHAKA_MIDNIGHT = "2026-12-11T18:00:00.000Z"; // Sat 12 Dec 2026, 00:00 Dhaka

  it("is Saturday 00:00 in Dhaka for every moment of that week", () => {
    for (const iso of [
      "2026-12-11T18:00:00Z", // Sat 00:00
      "2026-12-12T03:00:00Z", // Sat 09:00
      "2026-12-15T10:00:00Z", // Tue
      "2026-12-18T17:59:59Z", // Fri 23:59:59
    ]) {
      expect(weekStart(new Date(iso)).toISOString()).toBe(SATURDAY_DHAKA_MIDNIGHT);
    }
  });

  it("starts a new week at Saturday 00:00 Dhaka (Friday 18:00 UTC)", () => {
    expect(weekStart(new Date("2026-12-18T18:00:00Z")).toISOString()).toBe(
      "2026-12-18T18:00:00.000Z",
    );
    expect(weekStart(new Date("2026-12-11T17:59:59Z")).toISOString()).toBe(
      "2026-12-04T18:00:00.000Z",
    );
  });

  it("crosses month and year boundaries", () => {
    // Thu 1 Jan 2026 → Sat 27 Dec 2025
    expect(weekStart(new Date("2026-01-01T06:00:00Z")).toISOString()).toBe(
      "2025-12-26T18:00:00.000Z",
    );
  });

  it("refuses an invalid date", () => {
    expect(() => weekStart(new Date(Number.NaN))).toThrow(RangeError);
  });
});
