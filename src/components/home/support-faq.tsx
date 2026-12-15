import { ChevronDownIcon, MessageCircleIcon, MinusIcon, PhoneIcon, PlusIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button-variants";
import { SectionLabel } from "@/components/ui/section-label";
import { home, homeData, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { chevron, summary } from "./admission";
import { container, external, Rich, sectionY, SectionHeader, tel } from "./parts";

/**
 * Lillah boarding and zakat (docs/11-HOMEPAGE.md §3 row 16), on the contact page (owner,
 * 2026-12-15). The support card is on --bg-surface (owner, 2026-12-12).
 */
export function Support({ lang }: { lang: HomeLang }) {
  const s = home[lang].support;
  return (
    <section id="support" aria-labelledby="support-title" className={cn(container, sectionY, "render-later")}>
      <div
        data-reveal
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
    </section>
  );
}

/**
 * The parents' questions (docs/11-HOMEPAGE.md §3 row 16), on the admission page (owner,
 * 2026-12-15): an accordion of <details>, the first open, as on the old site. It keeps the old
 * section's id, support-faq.
 */
export function Faq({ lang }: { lang: HomeLang }) {
  const c = home[lang];
  return (
    <section id="support-faq" aria-labelledby="faq-title" className={cn(container, sectionY, "render-later")}>
      <div className="flex flex-col gap-10">
        <SectionHeader id="faq-title" label={c.faq.label} title={c.faq.title} inColumn />
        {/* Start-aligned, each item as tall as its content (owner, 2026-12-13). Below 768px one
            box with dividing lines, the question 16px and the answer 15px. From 768px the old
            site's style: each question its own card, 12px apart, the list centered and at most
            860px wide; the question 17px bold with a plus that turns into a minus, a dashed line
            above the 16px answer. The first question starts open. */}
        <div data-reveal className="mx-auto w-full divide-y rounded-lg bg-surface px-6 ring-1 ring-line min-[48rem]:flex min-[48rem]:max-w-[53.75rem] min-[48rem]:flex-col min-[48rem]:gap-3 min-[48rem]:divide-y-0 min-[48rem]:bg-transparent min-[48rem]:px-0 min-[48rem]:ring-0">
          {c.faq.items.map((item, i) => (
            <details
              key={item.question}
              open={i === 0}
              className="group min-[48rem]:rounded-md min-[48rem]:bg-surface min-[48rem]:px-5.5 min-[48rem]:py-4 min-[48rem]:ring-1 min-[48rem]:ring-line"
            >
              <summary className={cn(summary, "min-h-0 py-3 text-start min-[48rem]:min-h-11 min-[48rem]:py-0")}>
                <h3 className="text-base font-semibold min-[48rem]:text-lg min-[48rem]:font-bold">{item.question}</h3>
                <ChevronDownIcon aria-hidden className={cn(chevron, "min-[48rem]:hidden")} />
                <PlusIcon aria-hidden className="size-5.5 shrink-0 text-primary group-open:hidden max-[48rem]:hidden" />
                <MinusIcon aria-hidden className="hidden size-5.5 shrink-0 text-primary min-[48rem]:group-open:block" />
              </summary>
              <p className="max-w-[75ch] pb-5 text-md text-muted min-[48rem]:mt-2.5 min-[48rem]:max-w-none min-[48rem]:border-t min-[48rem]:border-dashed min-[48rem]:pt-2.5 min-[48rem]:pb-0 min-[48rem]:text-base">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
