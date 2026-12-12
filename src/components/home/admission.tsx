import { BusIcon, ChevronDownIcon, FileTextIcon, MessageCircleIcon, PhoneIcon } from "lucide-react";

import { Band } from "@/components/decor/band";
import { Rings } from "@/components/decor/rings";
import { buttonVariants } from "@/components/ui/button-variants";
import { SectionLabel } from "@/components/ui/section-label";
import { home, homeData, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { container, external, Rich, sectionY, tel } from "./parts";

/** A summary that hides the browser's marker; the chevron turns when the <details> opens. */
export const summary =
  "flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 font-semibold text-heading [&::-webkit-details-marker]:hidden";
export const chevron = "size-5 shrink-0 text-primary group-open:rotate-180";

/**
 * Admission (docs/11-HOMEPAGE.md §3 row 15). The admission band (DESIGN.md §7): the rings, the
 * label, the title, the text, the lime "ভর্তি আবেদন" to /apply and the outline-light button with
 * the hero's own words to the syllabus (owner, 2026-12-12). Below it on --bg-page: the documents,
 * the directions, the phone box and the syllabus, a <details> that starts open, as on the old site.
 */
export function Admission({ lang }: { lang: HomeLang }) {
  const c = home[lang];
  const a = c.admission;
  const d = homeData.admission;
  return (
    <section id="admission" aria-labelledby="admission-title" className="render-later">
      <Band className="overflow-hidden">
        <Rings variant="band" />
        <div className={cn(container, "relative pt-16 pb-36 md:py-24")}>
          <div className="flex max-w-reading flex-col gap-4">
            <SectionLabel tone="dark">{a.label}</SectionLabel>
            <h2 id="admission-title" className="text-inverse">
              {a.title}
            </h2>
            <p className="text-xl text-inverse-muted">{a.text}</p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a href="/apply" hrefLang="bn" className={buttonVariants({ variant: "primary-on-dark", size: "lg" })}>
                {c.ui.apply}
              </a>
              <a href="#syllabus" className={buttonVariants({ variant: "outline-light", size: "lg" })}>
                {c.hero.buttons[2]}
              </a>
            </div>
          </div>
        </div>
      </Band>

      <div className={cn(container, sectionY, "flex flex-col gap-10")}>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-3 rounded-lg bg-surface p-6 ring-1 ring-line">
            <h3 className="flex items-center gap-3 text-2xl">
              <FileTextIcon aria-hidden className="size-6 shrink-0 text-primary" />
              {a.documents.title}
            </h3>
            <ul className="flex list-disc flex-col gap-2 ps-5 text-muted marker:text-primary">
              {a.documents.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-3 rounded-lg bg-surface p-6 ring-1 ring-line">
            <h3 className="flex items-center gap-3 text-2xl">
              <BusIcon aria-hidden className="size-6 shrink-0 text-primary" />
              {a.directions.title}
            </h3>
            <p className="text-muted [&_strong]:text-heading">
              <Rich runs={a.directions.text} />
            </p>
          </div>
          <div className="flex flex-col gap-4 rounded-lg bg-surface p-6 ring-1 ring-line">
            <h3 className="flex items-center gap-3 text-2xl">
              <PhoneIcon aria-hidden className="size-6 shrink-0 text-primary" />
              {a.phones.title}
            </h3>
            <dl className="flex flex-col divide-y">
              {a.phones.rows.map((row, i) => (
                <div key={row.label} className="flex flex-col gap-1 py-3 first:pt-0">
                  <dt className="font-semibold text-heading">{row.label}</dt>
                  <dd className="flex flex-wrap gap-x-5">
                    {d.phones[i].map((phone, j) => (
                      <a
                        key={phone}
                        href={tel(phone)}
                        className="inline-flex min-h-11 items-center font-bold text-primary underline-offset-4 hover:underline"
                      >
                        <span dir="ltr">{row.numbers[j]}</span>
                      </a>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
            <a
              href={d.whatsapp}
              {...external}
              className={cn(buttonVariants({ variant: "outline" }), "mt-auto self-start whitespace-normal")}
            >
              <MessageCircleIcon aria-hidden className="size-5" />
              {a.whatsapp}
            </a>
          </div>
        </div>

        <details id="syllabus" open className="group rounded-lg bg-surface px-6 ring-1 ring-line">
          <summary className={cn(summary, "flex-wrap py-3")}>
            <h3 className="text-3xl">{a.syllabus.title}</h3>
            <span className="inline-flex items-center gap-2 text-primary">
              <span className="group-open:hidden">{a.syllabus.show}</span>
              <span className="hidden group-open:inline">{a.syllabus.hide}</span>
              <ChevronDownIcon aria-hidden className={chevron} />
            </span>
          </summary>
          <ul className="grid gap-x-8 border-t py-6 md:grid-cols-2 lg:grid-cols-3">
            {a.syllabus.classes.map((item) => (
              <li key={item.name} className="flex flex-col gap-1 border-b py-4 max-md:last:border-b-0">
                <span className="font-bold text-heading">{item.name}</span>
                <span className="text-muted">{item.subjects}</span>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  );
}
