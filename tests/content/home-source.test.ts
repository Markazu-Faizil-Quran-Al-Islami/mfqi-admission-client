// docs/11-HOMEPAGE.md §7: nothing of the old site is lost, and nothing is reworded.
//
// Every string of docs/handoff/old-site/i18n.json is compared with the place it went to in
// content/home/<lang>.json. The old strings are split where they held HTML (<span>, <b>,
// <strong>, <a>, <br> …), and the emoji and arrows of §4 are removed; what is left must be equal,
// piece by piece, character for character. winners.json (the 21 achievement cards) is compared
// the same way, and the few words that only the rendered page has are compared with the DOM files.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import ar from "../../content/home/ar.json";
import bn from "../../content/home/bn.json";
import data from "../../content/home/data.json";
import en from "../../content/home/en.json";
import i18n from "../../docs/handoff/old-site/i18n.json";
import winners from "../../docs/handoff/old-site/winners.json";
import { homeDataSchema, homeLanguageSchema, type HomeContent } from "../../src/lib/content/schemas";

const LANGS = { bn, en, ar } as const;
type Lang = keyof typeof LANGS;

const EMOJI_AND_ARROWS = /[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}→←▶▷►▾▴]/gu;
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

function compare(source: unknown, mapped: Mapped | Record<string, Mapped>, where: string) {
  if (typeof source === "string") {
    expect(leafPieces(mapped as Leaf), where).toEqual(pieces(source));
    return;
  }
  if (source !== null && typeof source === "object" && !Array.isArray(source)) {
    // A keyed list (countryNames, intlRankTitles …): the same keys, each compared
    const obj = source as Record<string, unknown>;
    const out = mapped as Record<string, Mapped>;
    expect(Object.keys(out).sort(), `${where} keys`).toEqual(Object.keys(obj).sort());
    for (const k of Object.keys(obj)) compare(obj[k], out[k], `${where}.${k}`);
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

/** Where each old-site key lives now: every section of §3, and the title. */
const MAP: Record<string, (c: HomeContent) => Mapped | Record<string, Mapped>> = {
  // The owner added "(MFQI)" after the name (2026-12-13, search visibility); the rest is the old title.
  title: (c) => c.meta.title.replace(" (MFQI) |", " |"),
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

  // Phase 2B: sections 9–17
  intlEyebrow: (c) => c.achievements.label,
  intlTitle: (c) => c.achievements.title,
  intlSub: (c) => c.achievements.text,
  modeBtns: (c) => c.achievements.modes,
  rankPills: (c) => c.achievements.rank_pills,
  countryAll: (c) => c.achievements.country_all,
  countryNames: (c) => c.achievements.countries,
  countryLong: (c) => c.achievements.countries_long,
  intlRankTitles: (c) => c.achievements.rank_titles,
  countUnit: (c) => c.achievements.count_unit,
  watchVideo: (c) => c.achievements.watch_video,
  viewPoster: (c) => c.achievements.view_poster,
  intlPlaylistBtn: (c) => c.achievements.playlist,
  natEyebrow: (c) => c.national.label,
  natTitle: (c) => c.national.title,
  natSub: (c) => c.national.text,
  natPills: (c) => c.national.pills,
  natRankTitles: (c) => c.national.rank_titles,
  natHighlightTitle: (c) => c.national.highlight.title,
  natHighlightSub: (c) => c.national.highlight.line,
  pressEyebrow: (c) => c.press.label,
  pressTitle: (c) => c.press.title,
  pressSub: (c) => c.press.text,
  pressLogos: (c) => c.press.names,
  pressVideos: (c) => pairs(c.press.videos, (v) => [v.source, v.title, v.text]),
  stateTitle: (c) => c.press.receptions.title,
  stateList: (c) => c.press.receptions.points,
  deptEyebrow: (c) => c.departments.label,
  deptTitle: (c) => c.departments.title,
  deptSub: (c) => c.departments.text,
  depts: (c) => pairs(c.departments.items, (d) => [d.number, d.title, d.text]),
  mediaEyebrow: (c) => c.media.label,
  mediaTitle: (c) => c.media.title,
  mediaSub: (c) => c.media.text,
  plLabel: (c) => c.media.playlists.label,
  playlists: (c) => c.media.playlists.names,
  vtabs: (c) => c.media.tabs,
  videos: (c) => c.media.videos.map((v) => v.title),
  socialCtas: (c) => pairs(c.media.social, (s) => [s.title, s.line]),
  galEyebrow: (c) => c.gallery.label,
  galTitle: (c) => c.gallery.title,
  galSub: (c) => c.gallery.text,
  gallery: (c) => pairs(c.gallery.items, (g) => [g.title, g.line]),
  admEyebrow: (c) => c.admission.label,
  admTitle: (c) => c.admission.title,
  admDesc: (c) => c.admission.text,
  admDocsTitle: (c) => c.admission.documents.title,
  admDocs: (c) => c.admission.documents.items,
  admDirTitle: (c) => c.admission.directions.title,
  admDir: (c) => c.admission.directions.text,
  phoneBoxTitle: (c) => c.admission.phones.title,
  phoneLabels: (c) => c.admission.phones.rows.map((r) => r.label),
  waBtn: (c) => c.admission.whatsapp,
  sylTitle: (c) => c.admission.syllabus.title,
  sylShow: (c) => c.admission.syllabus.show,
  sylHide: (c) => c.admission.syllabus.hide,
  syllabus: (c) => pairs(c.admission.syllabus.classes, (s) => [s.name, s.subjects]),
  lillahEyebrow: (c) => c.support.label,
  lillahTitle: (c) => c.support.title,
  lillahDesc: (c) => c.support.text,
  lillahNote: (c) => c.support.note,
  lillahWa: (c) => c.support.whatsapp,
  faqEyebrow: (c) => c.faq.label,
  faqTitle: (c) => c.faq.title,
  faqs: (c) => pairs(c.faq.items, (f) => [f.question, f.answer]),
  contactEyebrow: (c) => c.contact.label,
  contactTitle: (c) => c.contact.title,
  contactLabels: (c) => c.contact.labels,
  contactAddr: (c) => c.contact.address,
  formPh: (c) => c.contact.form.fields,
  formSubmit: (c) => c.contact.form.submit,
  formSent: (c) => c.contact.form.sent,
};

const source = i18n as Record<Lang, Record<string, unknown>>;

/** A node of the old page's DOM files */
type Node = { tag: string; id?: string; class?: string; text?: string; href?: string; alt?: string; title?: string; children?: Node[] };
const flat = (n: Node): Node[] => [n, ...(n.children ?? []).flatMap(flat)];
const domBn = (await import("../../docs/handoff/old-site/dom-bn.json")).default as { blocks: Node[] };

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
  it("each of the 129 keys is mapped or is dir", () => {
    for (const lang of Object.keys(LANGS) as Lang[]) {
      const keys = Object.keys(source[lang]).sort();
      expect(keys).toHaveLength(129);
      const known = [...Object.keys(MAP), "dir"].sort();
      expect(keys).toEqual(known);
    }
  });

  it("dir is the direction of the language's root layout", () => {
    expect([source.bn.dir, source.en.dir, source.ar.dir]).toEqual(["ltr", "ltr", "rtl"]);
  });
});

describe.each(Object.keys(LANGS) as Lang[])("%s: every string, character for character", (lang) => {
  it.each(Object.keys(MAP))("%s", (key) => {
    compare(source[lang][key], MAP[key](LANGS[lang] as HomeContent), `${lang}.${key}`);
  });
});

type Winner = (typeof winners.winners)[number] & { crestLabel?: string; fbUrl?: string; contain?: boolean };
type WinnerText = { name: string; rankText: string; comp: string; note: string; crestLabel?: string };
const cards = winners.winners as Winner[];
const cardText = (lang: Lang, i: number): WinnerText =>
  lang === "bn" ? cards[i] : (winners.winners_i18n[lang] as WinnerText[])[i];

describe("winners.json: the 21 achievement cards", () => {
  describe.each(Object.keys(LANGS) as Lang[])("%s", (lang) => {
    it.each(cards.map((_, i) => i))("card %i, character for character", (i) => {
      const old = cardText(lang, i);
      const card = (LANGS[lang] as HomeContent).winners[i];
      compare(old.name, card.name, `${lang} card ${i} name`);
      compare(old.rankText, card.rank_text, `${lang} card ${i} rank`);
      compare(old.comp, card.competition, `${lang} card ${i} competition`);
      compare(old.note, card.note, `${lang} card ${i} note`);
      if (cards[i].crestLabel) compare(old.crestLabel, card.crest_label ?? "", `${lang} card ${i} crest`);
      else expect(card.crest_label).toBeUndefined();
    });
  });

  it("data.json has each card's country, rank, video or link, and picture as winners.json", () => {
    cards.forEach((w, i) => {
      const d = data.winners[i] as (typeof data.winners)[number] & {
        youtube?: string;
        link?: string;
        picture?: { src: string };
        contain?: boolean;
        crest?: boolean;
      };
      expect([d.country, d.rank], `card ${i}`).toEqual([w.country, w.rank]);
      if (w.ytId) expect(d.youtube).toBe(w.ytId);
      else expect(d.link).toBe(w.fbUrl ?? "https://www.facebook.com/AlFayezMedia");
      if (w.img) expect(d.picture?.src).toBe(`/images/home/${w.img.replace(/^images\//, "")}`);
      else expect(d.crest).toBe(true);
      expect(Boolean(d.contain)).toBe(Boolean(w.contain));
    });
  });

  it("the countries, rank groups and flags are winners.json's own", () => {
    expect(data.achievements.countries).toEqual(winners.intl_countries.map((c) => c.id));
    expect(data.achievements.ranks).toEqual(winners.intl_ranks.map((r) => r.id));
    expect(data.achievements.national_ranks).toEqual(winners.nat_ranks.map((r) => r.id));
    expect(data.achievements.flags).toEqual(winners.flags);
    // The Bengali labels of winners.json are the same words as i18n.json's
    expect(winners.intl_countries.map((c) => bn.achievements.countries_long[c.id as keyof typeof bn.achievements.countries_long])).toEqual(
      winners.intl_countries.map((c) => c.label),
    );
    for (const r of winners.intl_ranks)
      expect(bn.achievements.rank_titles[String(r.id) as "1" | "3" | "0"]).toBe(tidy(r.label));
    for (const r of winners.nat_ranks)
      expect(bn.national.rank_titles[String(r.id) as "1" | "2" | "3"]).toBe(tidy(r.label));
  });
});

describe("words that are not from i18n.json", () => {
  it("the descriptions are the old words with the name and (MFQI) first (11-HOMEPAGE §2; owner, 2026-12-13)", async () => {
    const dom = (await import("../../docs/handoff/old-site/dom-bn.json")).default as {
      description: string;
    };
    const BN = "মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা";
    expect(bn.meta.description).toBe(dom.description.replace(`${BN} —`, `${BN} (MFQI) —`));
    const lower = (s: string) => s[0].toLowerCase() + s.slice(1);
    expect(en.meta.description).toBe(`Markazu Faizil Quran Al-Islami Dhaka (MFQI) — ${lower(en.hero.text)}`);
    expect(ar.meta.description).toBe(`مركز فيض القرآن الإسلامي دكا (MFQI) — ${ar.hero.text}`);
  });

  it("every title and description names the madrasa with (MFQI) right after it, at the start", () => {
    for (const c of [bn, en, ar]) {
      const name = c.meta.title.split(" (MFQI)")[0];
      expect(c.meta.title.startsWith(`${name} (MFQI) | `)).toBe(true);
      expect(c.meta.description.startsWith(`${name} (MFQI) — `)).toBe(true);
    }
  });

  it("the top bar's phone numbers are the old page's own text in each language", async () => {
    for (const lang of Object.keys(LANGS) as Lang[]) {
      const dom = (await import(`../../docs/handoff/old-site/dom-${lang}.json`)).default;
      const topbar = JSON.stringify(dom.blocks[0]);
      for (const phone of LANGS[lang].topbar.phones) expect(topbar).toContain(`📞 ${phone}`);
    }
  });

  // Phase 2B: words the old page shows that are not in i18n.json, taken from each language's DOM
  it.each(Object.keys(LANGS) as Lang[])("%s: phone numbers, view counts and the map title are the old page's", async (lang) => {
    const dom = (await import(`../../docs/handoff/old-site/dom-${lang}.json`)).default as { blocks: Node[] };
    const c = LANGS[lang] as HomeContent;
    const all = (id: string) => flat(dom.blocks.find((b) => b.id === id)!);
    const linkTexts = (id: string, re: RegExp) =>
      all(id).filter((n) => n.tag === "a" && re.test(n.href ?? "")).map((n) => tidy(n.text ?? ""));
    expect(all("departments").filter((n) => n.class === "dept-phone").map((n) => tidy(n.text ?? ""))).toEqual(
      c.departments.items.map((d) => d.phones.join(" · ")),
    );
    expect(linkTexts("admission", /^tel:/)).toEqual(c.admission.phones.rows.flatMap((r) => r.numbers));
    expect(linkTexts("support-faq", /^tel:/)).toEqual([c.support.phone]);
    expect(linkTexts("contact", /^tel:/)).toEqual(c.contact.phones);
    expect(all("media").filter((n) => n.class === "views").map((n) => tidy(n.text ?? ""))).toEqual(
      c.media.videos.map((v) => v.views),
    );
    expect(all("contact").find((n) => n.tag === "iframe")?.title).toBe(c.contact.map_title);
  });

  it("the map is the old site's frame, corrected to the madrasa's own listing (owner, 2026-12-13)", () => {
    // The old site searched only the address, so Google put the pin on the road. The owner
    // corrected it: the madrasa's Google Maps listing (docs/10-OPEN-ITEMS.md I-20).
    const html = readFileSync("docs/handoff/old-site/index.html", "utf8");
    const oldSrc = html.match(/<iframe[^>]*src="([^"]+)"/)![1];
    expect(oldSrc).toContain("q=Harirampur");
    expect(data.contact.map).not.toBe(oldSrc);
    expect(data.contact.map).toContain("23.7900004,90.3424628");
    expect(data.contact.map).toMatch(/&output=embed$/);
  });

  it("the contact form's WhatsApp message is the old script's", () => {
    const script = readFileSync("docs/handoff/old-site/script.js", "utf8");
    const w = data.contact.whatsapp;
    const line = script.split("\n").find((l) => l.includes("const text = "))!.trim();
    // const text = `আসসালামু আলাইকুম।\nনাম: ${f.name.value}\nমোবাইল: ${f.phone.value}\n\n${f.message.value}`;
    const [greeting, name, phone] = line.slice(line.indexOf("`") + 1).split("\\n");
    expect([greeting, name.split(" $")[0], phone.split(" $")[0]]).toEqual([w.greeting, w.name, w.phone]);
    expect(script).toContain("window.open(`" + w.to + "?text=");
  });

  it("the gallery's Bengali alt texts are the old page's", () => {
    const dom = flat(domBn.blocks.find((b) => b.id === "gallery")!);
    expect(dom.filter((n) => n.tag === "img").map((n) => n.alt)).toEqual(data.gallery.map((g) => g.alt_bn));
  });

  it("no emoji, arrow or HTML tag is left in any language file (11-HOMEPAGE §4, §1)", () => {
    for (const c of [bn, en, ar]) {
      const all = JSON.stringify(c);
      expect(all).not.toMatch(EMOJI_AND_ARROWS);
      expect(all).not.toMatch(/<[a-z/][^>]*>/i);
    }
  });
});
