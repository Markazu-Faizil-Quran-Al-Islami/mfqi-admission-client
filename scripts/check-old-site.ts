// After `next build`: nothing of the old site is lost when the one page became eight
// (docs/plans/site-pages.md §9). For each language, the prerendered HTML of its eight pages
// together must hold every string of docs/handoff/old-site/i18n.json and every winner card of
// winners.json, piece by piece as tests/content/home-source.test.ts cuts them (split at the old
// HTML tags, the emoji and arrows of docs/11-HOMEPAGE.md §4 removed). Text and the words in
// alt, title, aria-label, placeholder and content attributes count. The few strings the pages
// never show, by design, are listed in NOT_ON_THE_PAGES with their reason.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import i18n from "../docs/handoff/old-site/i18n.json";
import winners from "../docs/handoff/old-site/winners.json";
import { ALL_PATHS, LANGS, type SiteLang } from "../src/lib/site-pages";

const app = path.join(process.cwd(), ".next", "server", "app");
const file = (p: string) => path.join(app, p === "/" ? "index.html" : `${p.slice(1)}.html`);

const EMOJI_AND_ARROWS = /[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}→←▶▷►▾▴]/gu;
const tidy = (s: string) => s.replace(EMOJI_AND_ARROWS, "").replace(/\s+/g, " ").trim();
const pieces = (s: string) => s.split(/<[^>]+>/).map(tidy).filter(Boolean);

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s: string) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e: string) =>
    e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (ENTITIES[e] ?? m),
  );

/** The visible text and the words in a page's attributes, each as one tidy line. */
function pageText(html: string): string {
  const attrs = [...html.matchAll(/\s(?:alt|title|aria-label|placeholder|content)="([^"]*)"/g)].map((m) => m[1]);
  const body = html
    .replace(/<script\b[\s\S]*?<\/script>/g, " ")
    .replace(/<style\b[\s\S]*?<\/style>/g, " ")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]+>/g, " ");
  return tidy(decode([body, ...attrs].join(" \n ")));
}

/** Old strings the built pages do not show, on purpose; "*" means every language. */
const NOT_ON_THE_PAGES: { key: string; lang: SiteLang | "*"; why: string }[] = [
  { key: "dir", lang: "*", why: "the text direction (ltr, rtl), an attribute value, not words" },
];

type Old = string | Old[] | { [k: string]: Old };
function collect(value: Old, where: string, out: { where: string; piece: string }[]) {
  if (typeof value === "string") for (const piece of pieces(value)) out.push({ where, piece });
  else if (Array.isArray(value)) value.forEach((v, i) => collect(v, `${where}[${i}]`, out));
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) collect(v, `${where}.${k}`, out);
}

let missing = 0;
for (const lang of LANGS) {
  const pages = ALL_PATHS.filter((p) => p.lang === lang);
  const absent = pages.filter((p) => !existsSync(file(p.path)));
  if (absent.length) {
    console.error(`✗ ${lang}: no prerendered HTML for ${absent.map((p) => p.path).join(", ")} (run npm run build)`);
    missing++;
    continue;
  }
  const text = pages.map((p) => pageText(readFileSync(file(p.path), "utf8"))).join(" \n ");

  const wanted: { where: string; piece: string }[] = [];
  for (const [key, value] of Object.entries((i18n as Record<string, Record<string, Old>>)[lang])) {
    if (NOT_ON_THE_PAGES.some((n) => n.key === key && (n.lang === "*" || n.lang === lang))) continue;
    collect(value, `i18n.${lang}.${key}`, wanted);
  }
  // The words of each card (not its country key, picture or video id)
  const cards = (lang === "bn" ? winners.winners : (winners.winners_i18n as unknown as Record<string, Record<string, string>[]>)[lang]) as Record<string, string>[];
  cards.forEach((card, i) => {
    for (const k of ["name", "countryTag", "rankText", "comp", "note"]) if (card[k]) collect(card[k], `winners.${lang}[${i}].${k}`, wanted);
  });

  const lost = wanted.filter((w) => !text.includes(w.piece));
  // The home title: the owner added "(MFQI)" after the name (2026-12-13), so it is checked without it.
  const realLost = lost.filter((w) => !(w.where.endsWith(".title") && text.includes(w.piece.replace(" |", " (MFQI) |"))));
  for (const w of realLost) console.error(`✗ ${w.where}: "${w.piece.slice(0, 90)}" is on none of the ${lang} pages`);
  missing += realLost.length;
  if (!realLost.length) console.log(`✓ ${lang}: all ${wanted.length} old-site pieces are on its ${pages.length} pages`);
}

if (missing) process.exit(1);
console.log("Nothing of the old site is lost.");
