import { MegaphoneIcon } from "lucide-react";

import { Media } from "@/components/home/media";
import { Press } from "@/components/home/press";
import { siteText, type HomeLang } from "@/lib/content";

import { Cards, NewSection } from "../new-section";
import { SitePage } from "../site-page";

/**
 * Media (docs/plans/site-pages.md §2): the press (media names and the two video reports) and Al
 * Fayez Media (playlists, filters, videos, social cards) as they were; then a sample section,
 * news and notices. The press sits on the page background here, so it does not run into the
 * media's surface band (its cards take --bg-surface, DESIGN.md §7).
 */
export function MediaPage({ lang }: { lang: HomeLang }) {
  const s = siteText[lang].sections;
  return (
    <SitePage lang={lang} page="media">
      <Press lang={lang} onPage />
      <Media lang={lang} />
      <NewSection lang={lang} id="notices" title={s.notices.title} intro={s.notices.intro}>
        <Cards items={s.notices.items} icon={MegaphoneIcon} columns={3} />
      </NewSection>
    </SitePage>
  );
}
