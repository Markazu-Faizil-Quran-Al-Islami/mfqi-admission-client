import { SectionLabel } from "@/components/ui/section-label";
import { home, homeData, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { arabicFace, container, pillLabel, sectionY } from "./parts";

/**
 * Board results (docs/11-HOMEPAGE.md §3 row 4; DESIGN.md §7 "Tabs"): the year tabs are a radio
 * group, no JavaScript. The group is named by the section's title; arrow keys move between the
 * years. A year's panel is shown by CSS (globals.css, .radio-tabs, inside
 * `@supports selector(:has(*))`), so a browser without :has() shows all three years.
 * Owner, 2026-12-12: the header and the tabs centered; on phones one year button per row, full
 * width. The three figures in three cards (three columns from 761px, stacked on phones), as the
 * old site arranges them; on phones each class of the results is its own card.
 */
export function BoardResults({ lang }: { lang: HomeLang }) {
  const c = home[lang];
  const face = arabicFace(lang);
  return (
    <section
      id="board-results"
      aria-labelledby="board-title"
      className={cn(container, sectionY, "render-later radio-tabs flex flex-col gap-10")}
    >
      <div className="flex flex-col items-center gap-6 text-center">
        <div className="flex flex-col items-center gap-2 text-balance">
          <SectionLabel>{c.board.label}</SectionLabel>
          <h2 id="board-title">{c.board.title}</h2>
        </div>
        <fieldset className="flex flex-wrap justify-center gap-2.5 max-md:w-full max-md:flex-col">
          <legend className="sr-only">{c.board.title}</legend>
          {c.board.years.map((year, i) => (
            <label
              key={homeData.board.years[i]}
              className={cn(pillLabel, "justify-center max-md:w-full")}
            >
              <input
                type="radio"
                name="board-year"
                value={homeData.board.years[i]}
                defaultChecked={i === 0}
                data-tab={i}
                className="sr-only"
              />
              {year.tab}
            </label>
          ))}
        </fieldset>
      </div>
      {c.board.years.map((year, i) => (
        <div
          key={homeData.board.years[i]}
          id={`board-${homeData.board.years[i]}`}
          data-panel={i}
          // No display utility here: utilities outrank the hiding rule (globals.css, .radio-tabs,
          // in @layer components), and every year would show.
          className="space-y-10"
        >
          <ul className="grid gap-4 md:grid-cols-3">
            {year.figures.map((f) => (
              <li
                key={f.figure}
                className="flex flex-col items-center gap-1 rounded-lg bg-surface px-5 py-6 text-center ring-1 ring-line"
              >
                <span className={cn("text-9xl text-primary", face.numeral)}>{f.figure}</span>
                <span className="text-muted">{f.line}</span>
              </li>
            ))}
          </ul>
          <div className="md:overflow-hidden md:rounded-lg md:bg-surface md:ring-1 md:ring-line">
            {/* On phones each class is its own card, the class above its detail (owner, 2026-12-12).
                The explicit roles keep it a table for screen readers (WebKit drops table semantics
                when CSS changes the display of its parts). */}
            <table role="table" className="w-full border-separate border-spacing-0">
              <caption className="sr-only">{year.tab}</caption>
              <tbody role="rowgroup" className="max-md:flex max-md:flex-col max-md:gap-3">
                {year.rows.map((row) => (
                  <tr role="row" key={row.head} className="group max-md:block max-md:rounded-lg max-md:bg-surface max-md:px-4 max-md:py-3.5 max-md:ring-1 max-md:ring-line">
                    <th
                      scope="row"
                      role="rowheader"
                      className="block text-center align-top font-bold md:table-cell md:w-[34%] md:border-b md:px-7 md:py-4 md:group-last:border-b-0"
                    >
                      {row.head}
                    </th>
                    <td role="cell" className="block pt-1 text-center align-top md:table-cell md:border-b md:px-7 md:py-4 md:group-last:border-b-0">
                      {row.detail}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </section>
  );
}
