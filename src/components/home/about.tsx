import { Rotate3dIcon } from "lucide-react";
import Image from "next/image";

import { home, homeData, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { arabicFace, container, Icon, Rich, SectionHeader, sectionY } from "./parts";

/** The leaders title's width per 1px of font size (measured 2026-12-13: 13.213, 18.015, 9.378),
 * plus 1 for the icon beside it, which is 1em wide (owner, 2026-12-13, fifth round). */
const LEADERS_ROW_K = { bn: 14.213, en: 19.015, ar: 10.378 } as const;

/** A feature card (DESIGN.md §7): a 24px line icon, the title 19px/700, the text muted. */
function Feature({
  icon,
  title,
  text,
  heading,
  className,
}: {
  icon?: React.ComponentProps<typeof Icon>["name"];
  title: string;
  text: string;
  /** Mission and vision are headings; the short feature cards and leaders are not */
  heading?: boolean;
  className?: string;
}) {
  const Title = heading ? "h3" : "p";
  return (
    <div className={cn("flex flex-col items-center gap-2 rounded-lg p-6 text-center ring-1 ring-line", className)}>
      {icon && <Icon name={icon} />}
      <Title className="text-2xl font-bold text-heading">{title}</Title>
      <p className="text-muted">{text}</p>
    </div>
  );
}

/**
 * About (docs/11-HOMEPAGE.md §3 row 6): the label, title and two paragraphs, mission and vision;
 * beside them the banner and the four feature cards; below, the leadership.
 */
export function About({ lang }: { lang: HomeLang }) {
  const c = home[lang].about;
  const d = homeData.about;
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className={cn(container, sectionY, "render-later flex flex-col gap-12")}
    >
      <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
        <div data-reveal className="flex flex-col gap-6 text-center">
          <SectionHeader id="about-title" label={c.label} title={c.title} inColumn reveal={false} />
          <p>
            <Rich runs={c.lead} />
          </p>
          <p>{c.text}</p>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] gap-4">
            {c.mission.map((m, i) => (
              <Feature
                key={m.title}
                icon={d.mission_icons[i]}
                title={m.title}
                text={m.text}
                heading
                className="bg-surface"
              />
            ))}
          </div>
        </div>
        <div data-reveal className="flex flex-col gap-4 lg:order-first">
          <Image
            src={d.banner.src}
            alt={d.banner.alt_bn}
            lang={lang === "bn" ? undefined : "bn"}
            width={d.banner.width}
            height={d.banner.height}
            sizes="(max-width: 1100px) 100vw, 588px"
            className="h-auto w-full rounded-lg"
          />
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] gap-4">
            {c.features.map((f, i) => (
              <li key={f.title} className="flex">
                <Feature
                  icon={d.feature_icons[i]}
                  title={f.title}
                  text={f.text}
                  className="flex-1 bg-surface"
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="flex flex-col gap-6">
        {/* One line from 375px (owner, 2026-12-13): on phones its text as large as fits beside the
            1em icon and the 12px gap, (100vw − 32px sides − 12px gap − 2px spare) / (k + 1), where
            k is the title's width per 1px of font size (measured). */}
        <h3
          data-reveal
          style={{ "--lt-k": LEADERS_ROW_K[lang] } as React.CSSProperties}
          className="flex items-center justify-center gap-3 text-center min-[23.4375rem]:whitespace-nowrap max-md:[font-size:clamp(0.875rem,calc((100vw_-_46px)/var(--lt-k)),1.5rem)] md:text-8xl md:leading-[1.35]"
        >
          <Icon name={d.leaders_icon} className="size-[1em]" />
          {c.leaders.title}
        </h3>
        {/* Cards above 760px; on phones a plain list, a line between names (owner, 2026-12-12). */}
        <ul data-reveal-group className="grid gap-4 max-md:gap-0 md:grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))]">
          {c.leaders.people.map((p) => (
            <li
              data-reveal
              key={p.name}
              className="flex flex-col items-center gap-1 border-b py-3 text-center last:border-b-0 md:gap-2 md:rounded-lg md:border-b-0 md:bg-surface md:p-6 md:ring-1 md:ring-line"
            >
              <p className="text-2xl font-bold text-heading">{p.name}</p>
              <p className="text-muted">{p.role}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * Educational philosophy (docs/11-HOMEPAGE.md §3 row 7): a --bg-surface band, five principles as
 * flip cards (DESIGN.md §7; owner, 2026-12-12). Where the device hovers, above 760px and without
 * reduced motion, the front shows only the number and the card turns over on hover and on
 * keyboard focus to show the title and the text; everywhere else each card shows all three.
 * CSS only (globals.css, .flip); both faces are always in the page for screen readers.
 */
export function Philosophy({ lang }: { lang: HomeLang }) {
  const c = home[lang].philosophy;
  const face = arabicFace(lang);
  return (
    <section aria-labelledby="philosophy-title" className="render-later border-y bg-surface">
      <div className={cn(container, sectionY, "flex flex-col gap-10")}>
        <SectionHeader id="philosophy-title" label={c.label} title={c.title} text={c.text} />
        {/* Five in a row from 1101px; 3 + 2 from 761px; one column on phones. */}
        <ul data-reveal-group className="grid gap-4 md:grid-cols-6 lg:grid-cols-5">
          {c.principles.map((p, i) => (
            <li
              data-reveal
              key={p.number}
              // Focusable so that the keyboard turns the card as the pointer does.
              tabIndex={0}
              aria-labelledby={`principle-${i}`}
              className={cn("flip rounded-lg md:col-span-2 lg:col-span-1", i > 2 && "md:col-span-3")}
            >
              <div className="flip-inner">
                <div className="flip-front">
                  <Rotate3dIcon aria-hidden className="flip-hint" strokeWidth={1.75} />
                  <span className={cn("flip-number", face.numeral)}>{p.number}</span>
                </div>
                <div className="flip-back">
                  <h3 id={`principle-${i}`}>{p.title}</h3>
                  <p>{p.text}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
