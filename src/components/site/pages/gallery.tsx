import { ImagesIcon } from "lucide-react";

import { Gallery } from "@/components/home/gallery";
import { siteText, type HomeLang } from "@/lib/content";

import { Cards, NewSection } from "../new-section";
import { SitePage } from "../site-page";

/**
 * Gallery (docs/plans/site-pages.md §2): the photo gallery with its lightbox as it was; then a
 * sample section, the albums (plain tiles without pictures until the madrasa supplies them).
 */
export function GalleryPage({ lang }: { lang: HomeLang }) {
  const s = siteText[lang].sections;
  return (
    <SitePage lang={lang} page="gallery">
      <Gallery lang={lang} />
      <NewSection lang={lang} id="albums" title={s.albums.title} intro={s.albums.intro} surface>
        <Cards items={s.albums.items} icon={ImagesIcon} columns={3} onSurface />
      </NewSection>
    </SitePage>
  );
}
