import { BusIcon, ChevronDownIcon, FileTextIcon, MessageCircleIcon, PhoneIcon } from "lucide-react";

import { Band } from "@/components/decor/band";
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
 * Admission (docs/11-HOMEPAGE.md §3 row 15; owner, 2026-12-12): the old site's structure, all of
 * it inside the dark band. The left column: the label, the title, the text, the lime
 * "ভর্তি আবেদন" to /apply and the outline-light button with the hero's own words to the
 * syllabus, then the documents and the directions as panels on the band. The right column: the
 * phone card on --bg-surface with the WhatsApp button. Below them, still in the band, the
 * syllabus panel, a <details> that starts open as on the old site, its twelve classes in three
 * columns (one on phones). No rings here: the phone card sits where they were (DESIGN.md §8).
 * On phones the column's header and buttons are centered; the lists keep start alignment.
 */
export function Admission({ lang }: { lang: HomeLang }) {
  const c = home[lang];
  const a = c.admission;
  const d = homeData.admission;
  // Centered from 761px; start-aligned on phones (owner, 2026-12-13).
  const panel =
    "flex flex-col items-center gap-3 text-center rounded-md border-s-4 border-lime bg-hover-on-dark px-5 py-4 max-md:items-start max-md:text-start";
  const panelTitle = "flex items-center justify-center gap-3 text-2xl text-inverse max-md:justify-start";
  return (
    <section id="admission" aria-labelledby="admission-title" className="render-later">
      <Band>
        <div className={cn(container, sectionY, "flex flex-col gap-10")}>
          {/* The header on top, centered across the band; below it two columns that start at the
              same height: the documents and directions on the start side, the department contact
              card on the far side. Below 1101px one column: the contact card first, then the
              documents and the directions (owner, 2026-12-13). */}
              <div data-reveal className="flex flex-col items-center gap-4 text-center">
                <SectionLabel tone="dark">{a.label}</SectionLabel>
                <h2 id="admission-title" className="text-balance text-inverse">
                  {a.title}
                </h2>
                <p className="text-xl text-inverse-muted">{a.text}</p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <a href="/apply" hrefLang="bn" className={buttonVariants({ variant: "primary-on-dark", size: "lg" })}>
                    {c.ui.apply}
                  </a>
                  <a href="#syllabus" className={buttonVariants({ variant: "outline-light", size: "lg" })}>
                    {c.hero.buttons[2]}
                  </a>
                </div>
              </div>
          <div className="grid items-start gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
            {/* The contact card comes first in the page, as on phones, so reading and Tab order
                follow the screen there; from 1101px the grid puts it in the far column. */}
            <div data-reveal className="flex flex-col gap-4 rounded-lg bg-surface p-6 shadow-lg md:p-8 lg:col-start-2 lg:row-start-1">
              <h3 className="flex items-center justify-center gap-3 text-2xl">
                <PhoneIcon aria-hidden className="size-6 shrink-0 text-primary" />
                {a.phones.title}
              </h3>
              <dl className="flex flex-col divide-y">
                {a.phones.rows.map((row, i) => (
                  <div key={row.label} className="flex flex-col items-center gap-1 py-3 text-center first:pt-0">
                    <dt className="font-semibold text-heading">{row.label}</dt>
                    <dd className="flex flex-wrap justify-center gap-x-5">
                      {d.phones[i].map((phone, j) => (
                        <a
                          key={phone}
                          href={tel(phone)}
                          className="inline-flex min-h-11 items-center font-bold text-primary"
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
                className={cn(buttonVariants({ variant: "outline" }), "w-full whitespace-normal")}
              >
                <MessageCircleIcon aria-hidden className="size-5" />
                {a.whatsapp}
              </a>
            </div>
            <div data-reveal className="flex flex-col gap-6 lg:col-start-1 lg:row-start-1">
              <div className={panel}>
                <h3 className={panelTitle}>
                  <FileTextIcon aria-hidden className="size-6 shrink-0 text-lime" />
                  {a.documents.title}
                </h3>
                {/* Centered without bullets from 761px; on phones start-aligned with its bullets. */}
                <ul role="list" className="flex flex-col gap-2 text-inverse-muted max-md:list-disc max-md:ps-5 max-md:marker:text-lime">
                  {a.documents.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className={panel}>
                <h3 className={panelTitle}>
                  <BusIcon aria-hidden className="size-6 shrink-0 text-lime" />
                  {a.directions.title}
                </h3>
                <p className="text-inverse-muted [&_strong]:text-inverse">
                  <Rich runs={a.directions.text} />
                </p>
              </div>
            </div>
          </div>

          <details data-reveal id="syllabus" open className="group rounded-lg px-5 ring-1 ring-line-on-dark md:px-6">
            <summary className={cn(summary, "flex-wrap justify-center py-3 text-center text-inverse")}>
              <h3 className="text-3xl text-inverse">{a.syllabus.title}</h3>
              <span className="inline-flex items-center gap-2 text-lime">
                <span className="group-open:hidden">{a.syllabus.show}</span>
                <span className="hidden group-open:inline">{a.syllabus.hide}</span>
                <ChevronDownIcon aria-hidden className={cn(chevron, "text-lime")} />
              </span>
            </summary>
            <ul className="grid gap-3 border-t border-line-on-dark py-5 md:grid-cols-2 lg:grid-cols-3">
              {a.syllabus.classes.map((item) => (
                <li key={item.name} className="flex flex-col items-center gap-1 rounded-md bg-hover-on-dark px-4 py-3.5 text-center">
                  <span className="font-bold text-inverse">{item.name}</span>
                  <span className="text-inverse-muted">{item.subjects}</span>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </Band>
    </section>
  );
}
