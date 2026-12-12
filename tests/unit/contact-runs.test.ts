import { describe, expect, it } from "vitest";

import { home } from "@/lib/content";
import { contactRuns, latinDigits } from "@/lib/content/contact-runs";

const links = (line: string) => contactRuns(line).flatMap((r) => ("href" in r ? [r.href] : []));

describe("contactRuns (the footer's contact lines)", () => {
  it("keeps every character of the line, in order", () => {
    for (const lang of ["bn", "en", "ar"] as const) {
      for (const line of home[lang].footer.contact.lines) {
        expect(contactRuns(line).map((r) => r.text).join("")).toBe(line);
      }
    }
  });

  it("makes the three phone numbers and the email links in every language", () => {
    for (const lang of ["bn", "en", "ar"] as const) {
      const all = home[lang].footer.contact.lines.flatMap(links);
      // Address, email, Hifz, Kitab (owner, 2026-12-12)
      expect(all, lang).toEqual([
        "mailto:mfqi.dhaka@gmail.com",
        "tel:+8801720107288",
        "tel:+8801777754011",
        "tel:+8801612222026",
      ]);
    }
  });

  it("dials Latin digits whatever digits the page shows", () => {
    expect(links("হিফজ: ০১৭২০-১০৭২৮৮")).toEqual(["tel:+8801720107288"]);
    expect(links("٠١٧٢٠-١٠٧٢٨٨")).toEqual(["tel:+8801720107288"]);
    expect(latinDigits("৬৭/১ ٦٧")).toBe("67/1 67");
  });

  it("leaves an address and other numbers as text", () => {
    expect(links("৬৭/১ হরিরামপুর, মিরপুর-১, ঢাকা-১২১৬")).toEqual([]);
    expect(links("Dhaka-1216")).toEqual([]);
  });
});
