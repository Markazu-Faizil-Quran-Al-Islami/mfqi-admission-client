// The Arabic words of the right-to-left block of /dev/components, read word for word from the
// old site (docs/handoff/old-site/i18n.json), as the owner allowed on 2026-12-11 for Phase 1R.
// content/home/ar.json replaces this file in Phase 2A.
//
// The old strings carry emoji and small HTML; docs/11-HOMEPAGE.md §4 drops the emoji and the
// tags and keeps every word.
import "server-only";

import i18n from "../../../../../docs/handoff/old-site/i18n.json";

const ar = i18n.ar;

/** Removes emoji and arrows (docs/11-HOMEPAGE.md §4), keeps the words. */
const words = (s: string) =>
  s
    .replace(/[\p{Extended_Pictographic}▶→️]/gu, "")
    .replace(/\s+/g, " ")
    .trim();

/** "<b>figure</b><small>line</small>" → the two parts */
function figure(s: string) {
  const big = /<b>(.*?)<\/b>/.exec(s)?.[1] ?? "";
  const small = /<small>(.*?)<\/small>/.exec(s)?.[1] ?? "";
  return { big: words(big), small: words(small) };
}

const [nameFirst, nameSecond] = ar.heroH1.split(/<span>|<\/span>/).map(words);

export const oldSiteAr = {
  name: [nameFirst, nameSecond] as const,
  heroSub: words(ar.heroSub),
  /** [achievements, recitation videos, admission syllabus] */
  heroBtns: ar.heroBtns.map(words),
  figures: [figure(ar.floatB1), figure(ar.floatB2)],
  boardEyebrow: words(ar.boardEyebrow),
  boardTitle: words(ar.boardTitle),
  yearTabs: ar.yearTabs.map(words),
  admEyebrow: words(ar.admEyebrow),
  admTitle: words(ar.admTitle),
  admDesc: words(ar.admDesc),
};
