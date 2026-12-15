import { HomeIcon } from "lucide-react";

import { Admission } from "@/components/home/admission";
import { container } from "@/components/home/parts";
import { Faq } from "@/components/home/support-faq";
import { buttonVariants } from "@/components/ui/button-variants";
import { home, siteText, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { AdmissionSteps } from "../admission-steps";
import { Cards, NewSection, Rows } from "../new-section";
import { SitePage } from "../site-page";

/**
 * Admission (docs/plans/site-pages.md §2): the admission band (documents, directions, department
 * contact, syllabus) as it was; the five admission steps (real, from /apply's content); two
 * sample sections, the calendar and the residential facilities; the parents' questions as they
 * were; and one clear "ভর্তি আবেদন" button to /apply.
 */
export function AdmissionPage({ lang }: { lang: HomeLang }) {
  const s = siteText[lang].sections;
  return (
    <SitePage lang={lang} page="admission">
      <Admission lang={lang} />
      <AdmissionSteps lang={lang} />
      <NewSection lang={lang} id="calendar" title={s.calendar.title} intro={s.calendar.intro}>
        <Rows rows={s.calendar.rows} />
      </NewSection>
      <NewSection lang={lang} id="residential" title={s.residential.title} intro={s.residential.intro} surface>
        <Cards items={s.residential.items} icon={HomeIcon} columns={3} onSurface />
      </NewSection>
      <Faq lang={lang} />
      <div className={cn(container, "flex justify-center pb-16 md:pb-24")}>
        <a href="/apply" hrefLang="bn" className={cn(buttonVariants({ variant: "primary", size: "lg" }), "max-md:w-full")}>
          {home[lang].ui.apply}
        </a>
      </div>
    </SitePage>
  );
}
