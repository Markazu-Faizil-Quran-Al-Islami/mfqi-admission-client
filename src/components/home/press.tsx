import { LandmarkIcon, PhoneIcon } from "lucide-react";

import { home, homeData, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { container, Rich, sectionY, SectionHeader, tel } from "./parts";
import { VideoCard } from "./video-card";

/** Chip (DESIGN.md §7): a pill on --bg-muted; a press name without a link is plain text in it. */
export const chip = "inline-flex min-h-11 items-center rounded-full bg-surface-muted px-4 font-medium text-body";

/**
 * In the press (docs/11-HOMEPAGE.md §3 row 11): the nine media names as chips, the two video
 * reports, and the state receptions as a feature card.
 */
export function Press({ lang }: { lang: HomeLang }) {
  const c = home[lang].press;
  return (
    <section id="press" aria-labelledby="press-title" className="render-later border-y bg-surface">
      <div className={cn(container, sectionY, "flex flex-col gap-10")}>
        <SectionHeader id="press-title" label={c.label} title={c.title} text={c.text} />
        <ul className="flex flex-wrap gap-2.5">
          {c.names.map((name) => (
            <li key={name} className={chip}>
              {name}
            </li>
          ))}
        </ul>
        <ul className="grid gap-6 lg:grid-cols-3 lg:items-start">
          {c.videos.map((video, i) => (
            <li key={homeData.press.videos[i]}>
              <VideoCard
                youtube={homeData.press.videos[i]}
                title={video.title}
                text={video.text}
                chip={video.source}
                heading="h3"
                sizes="(max-width: 1100px) calc(100vw - 64px), 376px"
                className="bg-page"
              />
            </li>
          ))}
          <li className="flex flex-col gap-4 rounded-lg bg-page p-6 ring-1 ring-line">
            <h3 className="flex items-center gap-3 text-2xl">
              <LandmarkIcon aria-hidden className="size-6 shrink-0 text-primary" />
              {c.receptions.title}
            </h3>
            <ul className="flex list-disc flex-col gap-3 ps-5 text-muted marker:text-primary [&_strong]:text-heading">
              {c.receptions.points.map((runs, i) => (
                <li key={i}>
                  <Rich runs={runs} />
                </li>
              ))}
            </ul>
          </li>
        </ul>
      </div>
    </section>
  );
}

/**
 * The departments (docs/11-HOMEPAGE.md §3 row 12): four columns without a box (DESIGN.md §7),
 * each number its own phone link (owner, 2026-12-12).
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
      <ul className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-4">
        {c.items.map((item, i) => (
          <li key={item.number} className="flex flex-col gap-3 border-t-2 border-heading pt-6">
            <span className="text-3xl font-bold text-primary">{item.number}</span>
            <h3 className="text-3xl">{item.title}</h3>
            <p className="text-muted">{item.text}</p>
            <ul className="mt-auto flex flex-wrap gap-x-5">
              {homeData.departments.phones[i].map((phone, j) => (
                <li key={phone}>
                  <a
                    href={tel(phone)}
                    className="inline-flex min-h-11 items-center gap-2 font-bold text-primary underline-offset-4 hover:underline"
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
