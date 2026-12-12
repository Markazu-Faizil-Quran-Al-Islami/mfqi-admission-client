import { SectionLabel } from "@/components/ui/section-label";
import { home, homeData, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { arabicFace, container, sectionY } from "./parts";

/**
 * Board results (docs/11-HOMEPAGE.md §3 row 4; DESIGN.md §7 "Tabs"): the year tabs are a radio
 * group, no JavaScript. The group is named by the section's title; arrow keys move between the
 * years. A year's panel is shown by CSS (globals.css, .radio-tabs, inside
 * `@supports selector(:has(*))`), so a browser without :has() shows all three years.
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
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-2">
          <SectionLabel>{c.board.label}</SectionLabel>
          <h2 id="board-title">{c.board.title}</h2>
        </div>
        <fieldset className="flex flex-wrap gap-2.5">
          <legend className="sr-only">{c.board.title}</legend>
          {c.board.years.map((year, i) => (
            <label
              key={homeData.board.years[i]}
              className={cn(
                "inline-flex min-h-12 cursor-pointer items-center rounded-full px-5 font-semibold text-body transition-colors md:min-h-11.5",
                "shadow-[inset_0_0_0_1.5px_var(--border)] hover:bg-surface-muted",
                "has-checked:bg-selected has-checked:text-on-selected has-checked:shadow-none",
                "has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-solid",
              )}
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
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-x-12 gap-y-4">
            {year.figures.map((f) => (
              <li key={f.figure} className="flex flex-col gap-1 py-1.5">
                <span className={cn("text-9xl text-primary", face.numeral)}>{f.figure}</span>
                <span className="text-muted">{f.line}</span>
              </li>
            ))}
          </ul>
          <div className="overflow-hidden rounded-lg bg-surface ring-1 ring-line">
            <table className="w-full border-separate border-spacing-0">
              <caption className="sr-only">{year.tab}</caption>
              <tbody>
                {year.rows.map((row) => (
                  <tr key={row.head} className="group">
                    {/* On phones the class sits above its detail (owner, 2026-12-12). */}
                    <th
                      scope="row"
                      className="block px-4 pt-3 text-start align-top font-bold md:table-cell md:w-[34%] md:border-b md:px-7 md:py-4 md:group-last:border-b-0"
                    >
                      {row.head}
                    </th>
                    <td className="block border-b px-4 pt-1 pb-3 text-start align-top group-last:border-b-0 md:table-cell md:px-7 md:py-4">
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
