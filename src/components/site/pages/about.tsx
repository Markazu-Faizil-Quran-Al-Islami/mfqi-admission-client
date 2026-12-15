import { BuildingIcon, UserRoundIcon } from "lucide-react";

import { About, Philosophy } from "@/components/home/about";
import { Founder } from "@/components/home/founder";
import { siteText, type HomeLang } from "@/lib/content";

import { Cards, NewSection, Rows } from "../new-section";
import { SitePage } from "../site-page";

/**
 * About (docs/plans/site-pages.md §2): the old site's about section with its leaders, the
 * philosophy and the founder with his sermons, as they were; then three sample sections: the
 * history, the teachers and the campus.
 */
export function AboutPage({ lang }: { lang: HomeLang }) {
  const s = siteText[lang].sections;
  return (
    <SitePage lang={lang} page="about">
      <About lang={lang} />
      <Philosophy lang={lang} />
      <Founder lang={lang} />
      <NewSection lang={lang} id="history" title={s.history.title} intro={s.history.intro} surface>
        <Rows rows={s.history.rows} />
      </NewSection>
      <NewSection lang={lang} id="teachers" title={s.teachers.title} intro={s.teachers.intro}>
        <Cards items={s.teachers.items} icon={UserRoundIcon} />
      </NewSection>
      <NewSection lang={lang} id="campus" title={s.campus.title} intro={s.campus.intro} surface>
        <Cards items={s.campus.items} icon={BuildingIcon} onSurface />
      </NewSection>
    </SitePage>
  );
}
