import { container, formatNumber, sectionY } from "@/components/home/parts";
import { applyPage, siteText, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { SectionIntro } from "./new-section";

/**
 * The five admission steps: Bengali as content/pages/apply.json has them (the /apply page's own
 * words), English and Arabic from content/site (new translations, unreviewed).
 */
export function admissionSteps(lang: HomeLang): { title: string; items: { title: string; text: string }[] } {
  if (lang === "bn") return { title: applyPage.steps.heading, items: applyPage.steps.items };
  const steps = siteText[lang].sections.steps;
  if (!steps) throw new Error(`content/site/${lang}.json has no sections.steps`);
  return steps;
}

/**
 * The admission steps on the admission page (docs/plans/site-pages.md §5, Ad1; real content): a
 * numbered row, one card per step, the number in a lime circle, the title as H3 and its text;
 * five across from 1101px, stacked below.
 */
export function AdmissionSteps({ lang }: { lang: HomeLang }) {
  const steps = admissionSteps(lang);
  return (
    <section id="steps" aria-labelledby="steps-title" className="render-later border-y bg-surface">
      <div className={cn(container, sectionY, "flex flex-col gap-10")}>
        <SectionIntro id="steps-title" title={steps.title} />
        <ol data-reveal-group className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {steps.items.map((step, i) => (
            <li
              data-reveal
              key={step.title}
              className="flex flex-col items-center gap-3 rounded-lg bg-page p-6 text-center ring-1 ring-line"
            >
              <span aria-hidden className="flex size-11 items-center justify-center rounded-full bg-lime text-xl font-bold text-on-lime">
                {formatNumber(lang, i + 1)}
              </span>
              <h3 className="text-2xl">{step.title}</h3>
              <p className="text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
