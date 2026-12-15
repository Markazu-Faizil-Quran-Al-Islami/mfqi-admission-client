// The multi-page site (docs/plans/site-pages.md): the page addresses, the new words in three
// languages, the sample sections and their production gate, and the year-by-year list.
import { readFileSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import { winnersByYear, winnerYear } from "@/components/site/years";
import { siteData, siteText } from "@/lib/content";
import { SAMPLE_SECTIONS } from "@/lib/content/schemas";
import { isSample, showSection } from "@/lib/sample-gate";
import { ALL_PATHS, linkHref, PAGES, pagePath } from "@/lib/site-pages";

import ar from "../../content/home/ar.json";
import bn from "../../content/home/bn.json";
import data from "../../content/home/data.json";
import en from "../../content/home/en.json";

describe("page addresses", () => {
  it("has the eight pages of the menu, in its order", () => {
    expect(PAGES).toEqual(data.nav);
  });

  it("gives every page its address in each language: 24 in all", () => {
    expect(ALL_PATHS).toHaveLength(24);
    expect(new Set(ALL_PATHS.map((p) => p.path)).size).toBe(24);
    expect(pagePath("bn", "home")).toBe("/");
    expect(pagePath("en", "home")).toBe("/en");
    expect(pagePath("ar", "about")).toBe("/ar/about");
    expect(pagePath("bn", "contact")).toBe("/contact");
  });

  it("turns a content link into the page in the visitor's language, keeping its anchor", () => {
    expect(linkHref("bn", "admission#syllabus")).toBe("/admission#syllabus");
    expect(linkHref("en", "achievements#achievements")).toBe("/en/achievements#achievements");
    expect(() => linkHref("bn", "nowhere")).toThrow();
  });
});

describe("the new words (content/site)", () => {
  const langs = { bn: siteText.bn, en: siteText.en, ar: siteText.ar };

  it("are unreviewed: only the madrasa approves a text", () => {
    for (const t of Object.values(langs)) expect(t.reviewed).toBe(false);
    expect(siteData.reviewed).toBe(false);
  });

  it("have the same rows and cards in the three languages", () => {
    const shape = (t: (typeof langs)["bn"]) =>
      SAMPLE_SECTIONS.map((id) => {
        const s = t.sections[id] as { rows?: unknown[]; items?: unknown[] };
        return [id, s.rows?.length, s.items?.length];
      });
    expect(shape(langs.en)).toEqual(shape(langs.bn));
    expect(shape(langs.ar)).toEqual(shape(langs.bn));
  });

  it("take the Bengali admission steps from /apply's content; English and Arabic translate all five", () => {
    expect(langs.bn.sections.steps).toBeUndefined();
    expect(langs.en.sections.steps?.items).toHaveLength(5);
    expect(langs.ar.sections.steps?.items).toHaveLength(5);
  });

  it("keep the owner's term for registration", () => {
    const bnText = JSON.stringify(langs.bn);
    expect(bnText).toContain("নিবন্ধন");
    expect(bnText).not.toMatch(/রেজিস্ট্রেশন/);
  });
});

describe("the sample sections", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("lists every new section with its state", () => {
    expect(Object.keys(siteData.sections).sort()).toEqual([...SAMPLE_SECTIONS].sort());
  });

  it.each(SAMPLE_SECTIONS)("%s: a ready section has no [slot] left in any language", (id) => {
    const text = JSON.stringify([siteText.bn, siteText.en, siteText.ar].map((t) => t.sections[id]));
    if (isSample(id)) expect(text).toMatch(/\[[^\]]+\]/);
    else expect(text).not.toMatch(/\[[^\]]+\]/);
  });

  it.each(SAMPLE_SECTIONS)("%s: built locally and on Preview, left out of Production while a sample", (id) => {
    vi.stubEnv("VERCEL_ENV", "");
    expect(showSection(id)).toBe(true);
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(showSection(id)).toBe(true);
    vi.stubEnv("VERCEL_ENV", "production");
    expect(showSection(id)).toBe(!isSample(id));
  });

  it.each(SAMPLE_SECTIONS)("%s: docs/10-OPEN-ITEMS.md says what the madrasa must supply", (id) => {
    const openItems = readFileSync("docs/10-OPEN-ITEMS.md", "utf8");
    expect(openItems).toContain(`\`content/site\` → \`${id}\``);
  });
});

describe("year by year", () => {
  const LATIN = (s: string) =>
    s.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6)).replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  const year = (w: { competition: string; note: string }) =>
    [w.competition, w.note].map((l) => LATIN(l).match(/(?<!\d)(?:19|20)\d{2}(?!\d)/)?.[0]).find(Boolean);

  it("reads the same year from each card in the three languages", () => {
    expect(en.winners.map(year)).toEqual(bn.winners.map(year));
    expect(ar.winners.map(year)).toEqual(bn.winners.map(year));
  });

  it("puts every card in one group, newest first, the one card without a year last", () => {
    const groups = winnersByYear();
    expect(groups.flatMap((g) => g.indexes).sort((a, b) => a - b)).toEqual(data.winners.map((_, i) => i));
    expect(groups.map((g) => g.year)).toEqual([2026, 2025, 2024, 2023, 2022, 2020, 2019, undefined]);
    expect(groups.at(-1)?.indexes).toEqual([19]);
    expect(winnerYear(0)).toBe(2026);
  });
});
