import { PlayIcon } from "lucide-react";
import Image from "next/image";

import { Logo } from "@/components/brand/logo";
import { Band } from "@/components/decor/band";
import { Rings } from "@/components/decor/rings";
import { buttonVariants } from "@/components/ui/button-variants";
import { home, homeData, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { arabicFace, container, RankChip } from "./parts";

/**
 * The hero (DESIGN.md §7, docs/11-HOMEPAGE.md §3 row 2): the name as the H1, the one-line
 * description, "ভর্তি আবেদন" first, the old site's three buttons, then the two figures that were
 * floating badges (§4); the logo in the rings. Only this logo is preloaded (CLAUDE.md §0).
 */
export function Hero({ lang }: { lang: HomeLang }) {
  const c = home[lang];
  const face = arabicFace(lang);
  const [achievements, media, admission] = homeData.hero.buttons;
  return (
    <Band as="section" id="home" aria-labelledby="home-title" className="overflow-hidden">
      <div
        className={cn(
          container,
          "flex flex-wrap items-center gap-x-14 gap-y-10 pt-16 pb-44 md:pt-21",
        )}
      >
        <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-6">
          <h1 id="home-title" translate="no" className={cn("text-9xl text-inverse", face.name)}>
            {c.hero.title.first}
            <span className={cn("block", lang !== "ar" && "font-normal")}>{c.hero.title.second}</span>
          </h1>
          <p className="max-w-[34em] text-3xl text-inverse-muted">{c.hero.text}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-3">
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
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
              <a href={media} className={buttonVariants({ variant: "text-on-dark", size: "lg" })}>
                <PlayIcon aria-hidden />
                {c.hero.buttons[1]}
              </a>
              <a href={admission} className={buttonVariants({ variant: "text-on-dark", size: "lg" })}>
                {c.hero.buttons[2]}
              </a>
            </div>
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-14 gap-y-5 border-t border-line-on-dark pt-6">
            {c.hero.figures.map((f) => (
              <li key={f.figure} className="flex flex-col gap-0.5">
                <span className={cn("text-6xl text-lime", face.numeral)}>{f.figure}</span>
                <span className="text-inverse-muted">{f.line}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="mx-auto w-full max-w-[430px] min-w-0 flex-[0_1_430px]">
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
        </div>
      </div>
    </Band>
  );
}

/**
 * The world-stage panel (DESIGN.md §7, docs/11-HOMEPAGE.md §3 row 3): it overlaps the hero by
 * 112px. Seven countries with flag and rank; each links to the achievements (Phase 2B).
 */
export function WorldStage({ lang }: { lang: HomeLang }) {
  const c = home[lang];
  return (
    <section aria-labelledby="world-title" className={cn(container, "relative -mt-28")}>
      <div className="flex flex-col gap-7 rounded-lg bg-surface px-4 py-8 shadow-lg md:px-10">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2 id="world-title" className="text-5xl">
            {c.world.title}
          </h2>
          <p className="text-muted">{c.world.text}</p>
        </div>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(84px,100%),1fr))] gap-x-3 gap-y-6">
          {c.world.countries.map((country, i) => (
            <li key={homeData.world.flags[i]}>
              <a
                href={homeData.world.href}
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
