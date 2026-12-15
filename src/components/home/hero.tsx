import { PlayIcon } from "lucide-react";
import Image from "next/image";

import { Logo } from "@/components/brand/logo";
import { Band } from "@/components/decor/band";
import { Rings } from "@/components/decor/rings";
import { buttonVariants } from "@/components/ui/button-variants";
import { home, homeData, type HomeLang } from "@/lib/content";
import { linkHref } from "@/lib/site-pages";
import { cn } from "@/lib/utils";

import { arabicFace, container, Icon, RankChip, sectionY } from "./parts";

/**
 * The hero (DESIGN.md §7, docs/11-HOMEPAGE.md §3 row 2): the name as the H1, the one-line
 * description, "ভর্তি আবেদন" first, the old site's three buttons; the logo in the rings with the
 * old site's two small cards on it (§4; owner, 2026-12-12), which come in once and float
 * (globals.css, .hero-card). Only this logo is preloaded (CLAUDE.md §0).
 */
export function Hero({ lang }: { lang: HomeLang }) {
  const c = home[lang];
  const face = arabicFace(lang);
  const [achievements, media, admission] = homeData.hero.buttons.map((page) => linkHref(lang, page));
  return (
    <Band as="section" id="home" aria-labelledby="home-title" className="overflow-hidden">
      <div
        className={cn(
          container,
          "flex flex-wrap items-center gap-x-14 gap-y-10 pt-16 pb-44 md:pt-21",
        )}
      >
        {/* Phones: centered (owner, 2026-12-12); from 761px with its column. */}
        <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-6 max-md:items-center max-md:text-center">
          <h1 id="home-title" translate="no" className={cn("text-9xl text-inverse", face.name)}>
            {c.hero.title.first}
            <span className={cn("block", lang !== "ar" && "font-normal")}>{c.hero.title.second}</span>
          </h1>
          <p className="max-w-[34em] text-3xl text-inverse-muted">{c.hero.text}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-3 max-md:justify-center">
            <a
              href="/apply"
              hrefLang="bn"
              className={cn(buttonVariants({ variant: "primary-on-dark", size: "lg" }), "text-2xl")}
            >
              {c.ui.apply}
            </a>
            <a
              href={achievements}
              className={cn(buttonVariants({ variant: "outline-light", size: "lg" }), "font-semibold")}
            >
              {c.hero.buttons[0]}
            </a>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3 max-md:justify-center">
              <a href={media} className={buttonVariants({ variant: "text-on-dark", size: "lg" })}>
                <PlayIcon aria-hidden />
                {c.hero.buttons[1]}
              </a>
              <a href={admission} className={buttonVariants({ variant: "text-on-dark", size: "lg" })}>
                {c.hero.buttons[2]}
              </a>
            </div>
          </div>
        </div>
        {/* The logo column: the pointer over it floats the two cards again (globals.css). */}
        <div className="hero-logo-area relative mx-auto w-full max-w-[430px] min-w-0 flex-[0_1_430px]">
          <div className="relative flex aspect-square items-center justify-center">
            <Rings variant="hero" />
            <Logo
              alt="" // the logo shows the name, which the h1 beside it already says
              sizes="(max-width: 760px) 58vw, 267px"
              preload
              variant="hero"
              className="relative w-[62%]"
            />
          </div>
          {/* The two cards: on the rings above 760px (the first at the upper start, the second
              at the lower end, clear of the logo's calligraphy; mirrored on /ar), side by side
              below the logo on phones. */}
          <ul className="mt-2 grid grid-cols-2 gap-3 max-[22.5rem]:grid-cols-1 md:contents">
            {c.hero.figures.map((f, i) => (
              <li
                key={f.figure}
                className={cn(
                  "hero-card md:absolute md:max-w-[62%]",
                  i === 0 ? "md:-start-[6%] md:top-[2%]" : "md:-end-[6%] md:bottom-[4%]",
                )}
              >
                <div className="hero-card-face flex h-full items-center gap-2 rounded-lg bg-surface px-3 py-3 shadow-lg md:gap-3 md:px-4">
                  <Icon name={homeData.hero.figure_icons[i]} className="size-6" />
                  <span className="flex min-w-0 flex-col">
                    <span className={cn("text-xl leading-snug font-bold text-heading", face.numeral)}>
                      {f.figure}
                    </span>
                    <span className="text-sm leading-snug text-muted">{f.line}</span>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Band>
  );
}

/**
 * The world-stage panel (DESIGN.md §7, docs/11-HOMEPAGE.md §3 row 3). Seven countries with flag
 * and rank; each links to the achievements (Phase 2B). Under the hero it overlapped the hero by
 * 112px; on the achievements page (owner, 2026-12-15) it follows the page header, so there it has
 * a section's space above and below instead of the overlap.
 */
export function WorldStage({ lang }: { lang: HomeLang }) {
  const c = home[lang];
  return (
    <section aria-labelledby="world-title" className={cn(container, sectionY, "relative")}>
      <div className="flex flex-col gap-7 rounded-lg bg-surface px-4 py-8 shadow-lg md:px-10">
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 id="world-title" className="text-5xl">
            {c.world.title}
          </h2>
          <p className="text-muted">{c.world.text}</p>
        </div>
        {/* Phones: rows of 84px items, centered, so the seventh flag sits alone in the middle of
            the last row (owner, 2026-12-12, second round); from 761px one row as before. */}
        <ul className="flex flex-wrap justify-center gap-x-3 gap-y-6 md:grid md:grid-cols-[repeat(auto-fit,minmax(84px,1fr))]">
          {c.world.countries.map((country, i) => (
            <li key={homeData.world.flags[i]} className="w-21 md:w-auto">
              <a
                href={linkHref(lang, homeData.world.href)}
                className="group flex flex-col items-center gap-2.5 rounded-sm text-center text-heading"
              >
                <Image
                  src={`/images/home/flags/${homeData.world.flags[i]}.svg`}
                  alt=""
                  width={66}
                  height={44}
                  unoptimized
                  className="h-11 w-16.5 rounded-sm object-cover ring-1 ring-line"
                />
                <span className="leading-snug font-semibold group-hover:text-primary">
                  {country.name}
                </span>
                <RankChip rank={country.rank} first={homeData.world.first[i]} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
