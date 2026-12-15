import { BoardResults } from "@/components/home/board-results";
import { Departments } from "@/components/home/press";
import { home, siteText, type HomeLang } from "@/lib/content";

import { NewSection, Rows, TwoColumnTable } from "../new-section";
import { SitePage } from "../site-page";

/**
 * Departments (docs/plans/site-pages.md §2): the four departments and the board results as they
 * were; then two sample sections: each department in detail (one panel per department, under its
 * real name from the content) and the daily routine.
 */
export function DepartmentsPage({ lang }: { lang: HomeLang }) {
  const s = siteText[lang].sections;
  const departments = home[lang].departments.items;
  return (
    <SitePage lang={lang} page="departments">
      <Departments lang={lang} />
      <BoardResults lang={lang} />
      <NewSection
        lang={lang}
        id="department_details"
        title={s.department_details.title}
        intro={s.department_details.intro}
        surface
      >
        <ul className="grid gap-4 lg:grid-cols-2">
          {departments.map((d) => (
            <li key={d.number} className="flex flex-col gap-4 rounded-lg bg-page p-6 ring-1 ring-line">
              <h3 className="text-center text-3xl">{d.title}</h3>
              <Rows rows={s.department_details.rows} />
            </li>
          ))}
        </ul>
      </NewSection>
      <NewSection lang={lang} id="routine" title={s.routine.title} intro={s.routine.intro}>
        <TwoColumnTable caption={s.routine.title} columns={s.routine.columns} rows={s.routine.rows} />
      </NewSection>
    </SitePage>
  );
}
