import { ChevronDownIcon, MessageCircleIcon, PhoneIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button-variants";
import { SectionLabel } from "@/components/ui/section-label";
import { home, homeData, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { chevron, summary } from "./admission";
import { container, external, Rich, sectionY, SectionHeader, tel } from "./parts";

/**
 * Lillah boarding and zakat, then the parents' questions (docs/11-HOMEPAGE.md §3 row 16). The
 * support card is on --bg-surface (owner, 2026-12-12); the FAQ is an accordion of <details>, the
 * first open, as on the old site.
 */
export function SupportFaq({ lang }: { lang: HomeLang }) {
  const c = home[lang];
  const s = c.support;
  return (
    <section
      id="support-faq"
      aria-labelledby="faq-title"
      className={cn(container, sectionY, "render-later flex flex-col gap-16 border-t")}
    >
      <div
        role="region"
        aria-labelledby="support-title"
        className="grid gap-8 rounded-lg bg-surface p-6 ring-1 ring-line md:p-10 lg:grid-cols-[3fr_2fr] lg:gap-12"
      >
        <div className="flex flex-col items-center gap-3 text-center">
          <SectionLabel>{s.label}</SectionLabel>
          <h2 id="support-title" className="text-6xl">
            {s.title}
          </h2>
          <p className="text-muted [&_strong]:text-heading">
            <Rich runs={s.text} />
          </p>
        </div>
        <div className="flex flex-col items-center justify-center gap-4 text-center">
          <p className="font-medium text-heading">{s.note}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href={tel(homeData.support.phone)} className={buttonVariants({ variant: "primary" })}>
              <PhoneIcon aria-hidden className="size-5" />
              <span dir="ltr">{s.phone}</span>
            </a>
            <a href={homeData.support.whatsapp} {...external} className={buttonVariants({ variant: "outline" })}>
              <MessageCircleIcon aria-hidden className="size-5" />
              {s.whatsapp}
            </a>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-10">
        <SectionHeader id="faq-title" label={c.faq.label} title={c.faq.title} inColumn />
        {/* Questions and answers start-aligned; each item as tall as its content; on desktop the
            column keeps its earlier width, 1176px (owner, 2026-12-13). */}
        <div className="mx-auto w-full max-w-[73.5rem] divide-y rounded-lg bg-surface px-6 ring-1 ring-line">
          {c.faq.items.map((item, i) => (
            <details key={item.question} open={i === 0} className="group">
              <summary className={cn(summary, "min-h-0 py-3 text-start")}>
                <h3 className="text-2xl font-semibold">{item.question}</h3>
                <ChevronDownIcon aria-hidden className={chevron} />
              </summary>
              <p className="max-w-[75ch] pb-5 text-muted">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
