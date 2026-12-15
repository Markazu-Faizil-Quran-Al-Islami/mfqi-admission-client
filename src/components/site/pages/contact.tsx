import { Contact } from "@/components/home/contact";
import { Support } from "@/components/home/support-faq";
import { siteText, type HomeLang } from "@/lib/content";

import { NewSection, Rows } from "../new-section";
import { SitePage } from "../site-page";

/**
 * Contact (docs/plans/site-pages.md §2): the contact section (details, map, WhatsApp form) and the
 * lillah boarding and zakat box as they were; then a sample section, the office hours.
 */
export function ContactPage({ lang }: { lang: HomeLang }) {
  const s = siteText[lang].sections;
  return (
    <SitePage lang={lang} page="contact">
      <Contact lang={lang} />
      <Support lang={lang} />
      <NewSection lang={lang} id="office_hours" title={s.office_hours.title} intro={s.office_hours.intro} surface>
        <Rows rows={s.office_hours.rows} />
      </NewSection>
    </SitePage>
  );
}
