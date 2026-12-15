import { container, formatNumber, RankChip, sectionY } from "@/components/home/parts";
import { home, homeData, siteText, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { SectionIntro } from "./new-section";

const LATIN = (s: string) =>
  s.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6)).replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));

/**
 * The year of a winner card: the first year (19xx or 20xx) in its Bengali competition line, else
 * in its note. The years are the same in the three languages (tests/content/site-pages.test.ts);
 * undefined for the one card that names no year.
 */
export function winnerYear(index: number): number | undefined {
  const w = home.bn.winners[index];
  for (const line of [w.competition, w.note]) {
    const m = LATIN(line).match(/(?<!\d)(?:19|20)\d{2}(?!\d)/);
    if (m) return Number(m[0]);
  }
  return undefined;
}

/** The winners grouped by year, newest first; the cards without a year last. */
export function winnersByYear(): { year: number | undefined; indexes: number[] }[] {
  const groups = new Map<number | undefined, number[]>();
  homeData.winners.forEach((_, i) => {
    const y = winnerYear(i);
    groups.set(y, [...(groups.get(y) ?? []), i]);
  });
  return [...groups.entries()]
    .sort(([a], [b]) => (a === undefined ? 1 : b === undefined ? -1 : b - a))
    .map(([year, indexes]) => ({ year, indexes }));
}

/**
 * Year by year (docs/plans/site-pages.md §5, C1; real content): all the winner cards of the
 * international and national achievements, grouped by the year their own text names, each row the
 * rank chip, the name and the competition. The card without a year goes under "সাল উল্লেখ নেই".
 */
export function Years({ lang }: { lang: HomeLang }) {
  const t = siteText[lang].sections.years;
  const c = home[lang];
  return (
    <section id="years" aria-labelledby="years-title" className={cn(container, sectionY, "render-later flex flex-col gap-10")}>
      <SectionIntro id="years-title" title={t.title} intro={t.intro} />
      <div data-reveal className="mx-auto flex w-full max-w-reading flex-col gap-8">
        {winnersByYear().map(({ year, indexes }) => (
          <div key={year ?? "none"} className="flex flex-col gap-3">
            <h3 className="text-center text-3xl text-primary">{year === undefined ? t.no_year : formatNumber(lang, year)}</h3>
            <ul className="flex flex-col divide-y rounded-lg bg-surface ring-1 ring-line">
              {indexes.map((i) => (
                <li key={i} className="flex flex-col items-start gap-2 px-5 py-4 md:flex-row md:items-center md:gap-4">
                  {/* A fixed column from 761px, so the names line up whatever the chip says */}
                  <span className="shrink-0 md:w-52">
                    <RankChip rank={c.winners[i].rank_text} first={homeData.winners[i].rank === 1} />
                  </span>
                  <span className="flex flex-col gap-0.5 text-start">
                    <span className="font-semibold text-heading">{c.winners[i].name}</span>
                    <span className="text-muted">{c.winners[i].competition}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
