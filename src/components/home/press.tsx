import { LandmarkIcon, PhoneIcon } from "lucide-react";

import { home, homeData, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { container, Rich, sectionY, SectionHeader, tel } from "./parts";
import { VideoCard } from "./video-card";

/** Chip (DESIGN.md §7): a pill on --bg-muted; a press name without a link is plain text in it. */
export const chip = "inline-flex min-h-11 items-center rounded-full bg-surface-muted px-4 font-medium text-body";

/**
 * In the press (docs/11-HOMEPAGE.md §3 row 11): the nine media names as chips and the two video
 * reports, two columns from 761px. The state receptions card moved to the achievements page
 * (Receptions below; owner, 2026-12-15). `onPage`: on the media page the press sits on the page
 * background, before the media's surface band, and its cards take --bg-surface (DESIGN.md §7).
 */
export function Press({ lang, onPage = false }: { lang: HomeLang; onPage?: boolean }) {
  const c = home[lang].press;
  return (
    <section id="press" aria-labelledby="press-title" className={cn("render-later", !onPage && "border-y bg-surface")}>
      <div className={cn(container, sectionY, "flex flex-col gap-10")}>
        <SectionHeader id="press-title" label={c.label} title={c.title} text={c.text} />
        {/* All nine on one row from 1101px where they fit, centered; on phones smaller chips in
            three or four centered rows (owner, 2026-12-12). They are text, not links. */}
        <ul data-reveal className="flex flex-wrap justify-center gap-1.5 md:gap-2">
          {c.names.map((name) => (
            <li key={name} className="inline-flex min-h-8 items-center rounded-full bg-surface-muted px-2.5 text-sm font-medium text-body md:min-h-10 md:px-3.5 md:text-base">
              {name}
            </li>
          ))}
        </ul>
        <ul data-reveal-group className="grid gap-6 md:grid-cols-2">
          {c.videos.map((video, i) => (
            <li data-reveal key={homeData.press.videos[i]}>
              <VideoCard
                youtube={homeData.press.videos[i]}
                title={video.title}
                text={video.text}
                chip={video.source}
                heading="h3"
                sizes="(max-width: 760px) calc(100vw - 32px), (max-width: 1304px) calc(50vw - 44px), 608px"
                className={onPage ? "bg-surface" : "bg-page"}
                // First on the media page: the two pictures are on its first screen, the first is its LCP.
                eager={onPage ? (i === 0 ? "high" : true) : undefined}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * The state receptions (docs/11-HOMEPAGE.md §3 row 11), the card that stood beside the press
 * videos, now on the achievements page in its own band (owner, 2026-12-15): start-aligned, with
 * its bullet markers as on the old site (owner, 2026-12-13), at most 760px wide and centered. The
 * card's title is the section's heading (H2), at the card's own size. On its own the card no
 * longer shrinks its text to the height of two video cards.
 */
export function Receptions({ lang }: { lang: HomeLang }) {
  const c = home[lang].press;
  return (
    <section id="receptions" aria-labelledby="receptions-title" className="render-later border-y bg-surface">
      <div className={cn(container, sectionY)}>
        <div data-reveal className="mx-auto flex max-w-reading flex-col gap-4 rounded-lg bg-page p-6 ring-1 ring-line md:p-8">
          <h2 id="receptions-title" className="flex items-center gap-3 text-2xl">
            <LandmarkIcon aria-hidden className="size-6 shrink-0 text-primary" />
            {c.receptions.title}
          </h2>
          <ul className="flex list-disc flex-col gap-3 ps-5 text-muted marker:text-primary [&_strong]:text-heading">
            {c.receptions.points.map((runs, i) => (
              <li key={i}>
                <Rich runs={runs} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** The old site's line icon of each department (docs/handoff/old-site/index.html, .dept-icon). */
export const departmentIcons = [
  <>
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
  </>,
  <>
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </>,
  <>
    <path d="M12 19l7-7 3 3-7 7-3-3z" />
    <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
    <path d="M2 2l7.586 7.586" />
    <circle cx="11" cy="11" r="2" />
  </>,
  <path key="scale" d="M12 3v18M5 8h14M5 8l-2 6h4l-2-6zm14 0l-2 6h4l-2-6zM8 21h8" />,
];

/**
 * The departments (docs/11-HOMEPAGE.md §3 row 12; owner, 2026-12-12): four cards as the old
 * site has them: --bg-surface, the 1px outline, a 4px lime line on top; the old line icon in
 * lime on a 56px --bg-dark tile; the number large and faint in the top far corner; the title,
 * the text, and the phone links at the bottom of the card, each number its own link. Four
 * columns from 1101px, two from 761px, stacked on phones; their contents start-aligned at every
 * width (owner, 2026-12-13).
 */
export function Departments({ lang }: { lang: HomeLang }) {
  const c = home[lang].departments;
  return (
    <section
      id="departments"
      aria-labelledby="departments-title"
      className={cn(container, sectionY, "render-later flex flex-col gap-12")}
    >
      <SectionHeader id="departments-title" label={c.label} title={c.title} text={c.text} />
      <ul data-reveal-group className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {c.items.map((item, i) => (
          <li
            data-reveal
            key={item.number}
            className="relative flex flex-col gap-3 overflow-hidden rounded-lg bg-surface px-6 pt-8 pb-5 ring-1 ring-line before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-lime before:content-['']"
          >
            <span aria-hidden className="absolute end-4 top-2 text-9xl leading-none font-extrabold text-heading/8">
              {item.number}
            </span>
            <span className="mb-1 flex size-14 items-center justify-center rounded-md bg-band text-lime">
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-7"
              >
                {departmentIcons[i]}
              </svg>
            </span>
            <h3 className="text-3xl">{item.title}</h3>
            <p className="text-muted">{item.text}</p>
            <ul className="mt-auto flex flex-wrap gap-x-4">
              {homeData.departments.phones[i].map((phone, j) => (
                <li key={phone}>
                  <a
                    href={tel(phone)}
                    className="inline-flex min-h-11 items-center gap-2 font-bold text-primary"
                  >
                    <PhoneIcon aria-hidden className="size-4.5" />
                    <span dir="ltr">{item.phones[j]}</span>
                  </a>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
