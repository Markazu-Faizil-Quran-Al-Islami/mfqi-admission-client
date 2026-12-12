// docs/11-HOMEPAGE.md §7: nothing of the old site is lost, and nothing is reworded.
//
// Every string of docs/handoff/old-site/i18n.json is compared with the place it went to in
// content/home/<lang>.json. The old strings are split where they held HTML (<span>, <b>,
// <strong>, <a>, <br> …), and the emoji and arrows of §4 are removed; what is left must be equal,
// piece by piece, character for character. Keys of the sections built in Phase 2B are todo.
import { describe, expect, it } from "vitest";

import ar from "../../content/home/ar.json";
import bn from "../../content/home/bn.json";
import data from "../../content/home/data.json";
import en from "../../content/home/en.json";
import i18n from "../../docs/handoff/old-site/i18n.json";
import { homeDataSchema, homeLanguageSchema, type HomeContent } from "../../src/lib/content/schemas";

const LANGS = { bn, en, ar } as const;
type Lang = keyof typeof LANGS;

const EMOJI_AND_ARROWS = /[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}→←▶▷►]/gu;
const tidy = (s: string) => s.replace(EMOJI_AND_ARROWS, "").replace(/\s+/g, " ").trim();
/** An old-site string, cut where it held a tag. */
const pieces = (s: string) => s.split(/<[^>]+>/).map(tidy).filter(Boolean);

type Run = { text: string };
/** A string, text runs, or a string that the old site wrote in several tagged pieces. */
type Leaf = string | Run[] | { parts: string[] };
type Mapped = Leaf | Mapped[];
const parts = (...p: string[]): Leaf => ({ parts: p });

function leafPieces(leaf: Leaf): string[] {
  if (typeof leaf === "string") return pieces(leaf);
  if (Array.isArray(leaf)) return leaf.map((r) => tidy(r.text)).filter(Boolean);
  return leaf.parts.map(tidy).filter(Boolean);
}

const isRuns = (v: unknown): v is Run[] =>
  Array.isArray(v) && v.length > 0 && typeof v[0] === "object" && v[0] !== null && "text" in v[0];

function compare(source: unknown, mapped: Mapped, where: string) {
  if (typeof source === "string") {
    expect(leafPieces(mapped as Leaf), where).toEqual(pieces(source));
    return;
  }
  expect(Array.isArray(source), where).toBe(true);
  expect(Array.isArray(mapped) && !isRuns(mapped), `${where} is a list`).toBe(true);
  const list = source as unknown[];
  const out = mapped as Mapped[];
  expect(out.length, `${where} length`).toBe(list.length);
  list.forEach((s, i) => compare(s, out[i], `${where}[${i}]`));
}

const year = (c: HomeContent, i: number) => c.board.years[i];
const pairs = <T,>(list: T[], f: (x: T) => string[]) => list.map(f);

/** Where each old-site key lives now (Phase 2A: sections 0–8 and 18 of §3, and the title). */
const MAP: Record<string, (c: HomeContent) => Mapped> = {
  title: (c) => c.meta.title,
  topbarAddr: (c) => c.topbar.address,
  brandMain: (c) => c.brand.main,
  brandSub: (c) => c.brand.sub,
  nav: (c) => c.nav,
  heroH1: (c) => parts(c.hero.title.first, c.hero.title.second),
  heroSub: (c) => c.hero.text,
  heroBtns: (c) => c.hero.buttons,
  floatB1: (c) => parts(c.hero.figures[0].figure, c.hero.figures[0].line),
  floatB2: (c) => parts(c.hero.figures[1].figure, c.hero.figures[1].line),
  champTitle: (c) => c.world.title,
  champSub: (c) => c.world.text,
  champFlags: (c) => pairs(c.world.countries, (x) => [x.name, x.rank]),
  boardEyebrow: (c) => c.board.label,
  boardTitle: (c) => c.board.title,
  yearTabs: (c) => c.board.years.map((y) => y.tab),
  board2026Kpis: (c) => pairs(year(c, 0).figures, (f) => [f.figure, f.line]),
  board2026List: (c) => pairs(year(c, 0).rows, (r) => [r.head, r.detail]),
  board2025Kpis: (c) => pairs(year(c, 1).figures, (f) => [f.figure, f.line]),
  board2025List: (c) => pairs(year(c, 1).rows, (r) => [r.head, r.detail]),
  board2024Kpis: (c) => pairs(year(c, 2).figures, (f) => [f.figure, f.line]),
  board2024List: (c) => pairs(year(c, 2).rows, (r) => [r.head, r.detail]),
  tickerLabel: (c) => c.news.label,
  tickerItems: (c) => c.news.items,
  aboutEyebrow: (c) => c.about.label,
  aboutTitle: (c) => c.about.title,
  aboutP1: (c) => c.about.lead,
  aboutP2: (c) => c.about.text,
  miniCards: (c) => pairs(c.about.features, (x) => [x.title, x.text]),
  mission: (c) => pairs(c.about.mission, (x) => [x.title, x.text]),
  leadersTitle: (c) => c.about.leaders.title,
  leaders: (c) => pairs(c.about.leaders.people, (x) => [x.name, x.role]),
  pillarsEyebrow: (c) => c.philosophy.label,
  pillarsTitle: (c) => c.philosophy.title,
  pillarsSub: (c) => c.philosophy.text,
  pillars: (c) => pairs(c.philosophy.principles, (x) => [x.number, x.title, x.text]),
  founderEyebrow: (c) => c.founder.label,
  founderName: (c) => c.founder.name,
  founderRoles: (c) => [...c.founder.roles, c.founder.contact],
  bookTag: (c) => c.founder.book.tag,
  bookTitle: (c) => c.founder.book.title,
  bookPub: (c) => c.founder.book.publisher,
  founderBio: (c) => c.founder.bio,
  founderQuote: (c) => c.founder.quote,
  founderBtns: (c) => c.founder.buttons,
  bayanEyebrow: (c) => c.founder.sermons.label,
  bayanTitle: (c) => c.founder.sermons.title,
  bayans: (c) => pairs(c.founder.sermons.videos, (x) => [x.chip, x.title]),
  bayanAll: (c) => c.founder.sermons.all,
  footerDesc: (c) => parts(...c.footer.description),
  footerQuickTitle: (c) => c.footer.quick.title,
  footerQuick: (c) => c.footer.quick.links,
  footerContactTitle: (c) => c.footer.contact.title,
  // Four lines now (owner, 2026-12-12): the old third line "Kitab · Email" is split at its " · "
  // and the email moved up; joined back, they must be the old three lines exactly.
  footerContactLines: (c) => {
    const [address, email, hifz, kitab] = c.footer.contact.lines;
    return [address, hifz, `${kitab} · ${email}`];
  },
  footerSocial: (c) => c.footer.social,
  footerCopy: (c) => c.footer.copyright,
};

/** Sections 9–17 of §3 and winners.json: built in Phase 2B. */
const PHASE_2B = [
  "intlEyebrow", "intlTitle", "intlSub", "modeBtns", "rankPills", "countryAll", "countryNames",
  "countryLong", "intlRankTitles", "countUnit", "watchVideo", "viewPoster", "intlPlaylistBtn",
  "natEyebrow", "natTitle", "natSub", "natPills", "natRankTitles", "natHighlightTitle",
  "natHighlightSub", "pressEyebrow", "pressTitle", "pressSub", "pressLogos", "pressVideos",
  "stateTitle", "stateList", "deptEyebrow", "deptTitle", "deptSub", "depts", "mediaEyebrow",
  "mediaTitle", "mediaSub", "plLabel", "playlists", "vtabs", "videos", "socialCtas", "galEyebrow",
  "galTitle", "galSub", "gallery", "admEyebrow", "admTitle", "admDesc", "admDocsTitle", "admDocs",
  "admDirTitle", "admDir", "phoneBoxTitle", "phoneLabels", "waBtn", "sylTitle", "sylShow",
  "sylHide", "syllabus", "lillahEyebrow", "lillahTitle", "lillahDesc", "lillahNote", "lillahWa",
  "faqEyebrow", "faqTitle", "faqs", "contactEyebrow", "contactTitle", "contactLabels",
  "contactAddr", "formPh", "formSubmit", "formSent",
];

const source = i18n as Record<Lang, Record<string, unknown>>;

describe("the home page content files", () => {
  it.each(Object.keys(LANGS) as Lang[])("%s.json matches its schema", (lang) => {
    expect(homeLanguageSchema.safeParse(LANGS[lang]).success).toBe(true);
  });

  it("data.json matches its schema", () => {
    expect(homeDataSchema.safeParse(data).success).toBe(true);
  });

  it("are not approved yet: only the madrasa sets reviewed to true (CLAUDE.md §4)", () => {
    for (const c of [bn, en, ar, data]) expect(c.reviewed).toBe(false);
  });
});

describe("every old-site key is accounted for", () => {
  it("each of the 129 keys is mapped, left for Phase 2B, or is dir", () => {
    for (const lang of Object.keys(LANGS) as Lang[]) {
      const keys = Object.keys(source[lang]).sort();
      expect(keys).toHaveLength(129);
      const known = [...Object.keys(MAP), ...PHASE_2B, "dir"].sort();
      expect(keys).toEqual(known);
    }
  });

  it("dir is the direction of the language's root layout", () => {
    expect([source.bn.dir, source.en.dir, source.ar.dir]).toEqual(["ltr", "ltr", "rtl"]);
  });
});

describe.each(Object.keys(LANGS) as Lang[])("%s: every Phase 2A string, character for character", (lang) => {
  it.each(Object.keys(MAP))("%s", (key) => {
    compare(source[lang][key], MAP[key](LANGS[lang] as HomeContent), `${lang}.${key}`);
  });

  for (const key of PHASE_2B) it.todo(`${key} (Phase 2B)`);
});

describe("words that are not from i18n.json", () => {
  it("the Bengali description is the old page's own meta description (11-HOMEPAGE §2)", async () => {
    const dom = (await import("../../docs/handoff/old-site/dom-bn.json")).default as {
      description: string;
    };
    expect(bn.meta.description).toBe(dom.description);
    expect(en.meta.description).toBe(en.hero.text);
    expect(ar.meta.description).toBe(ar.hero.text);
  });

  it("the top bar's phone numbers are the old page's own text in each language", async () => {
    for (const lang of Object.keys(LANGS) as Lang[]) {
      const dom = (await import(`../../docs/handoff/old-site/dom-${lang}.json`)).default;
      const topbar = JSON.stringify(dom.blocks[0]);
      for (const phone of LANGS[lang].topbar.phones) expect(topbar).toContain(`📞 ${phone}`);
    }
  });

  it("no emoji, arrow or HTML tag is left in any language file (11-HOMEPAGE §4, §1)", () => {
    for (const c of [bn, en, ar]) {
      const all = JSON.stringify(c);
      expect(all).not.toMatch(EMOJI_AND_ARROWS);
      expect(all).not.toMatch(/<[a-z/][^>]*>/i);
    }
  });
});
