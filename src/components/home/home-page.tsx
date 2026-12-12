import type { Metadata } from "next";

import { home, type HomeLang } from "@/lib/content";

import { About, Philosophy } from "./about";
import { BoardResults } from "./board-results";
import { Founder } from "./founder";
import { Hero, WorldStage } from "./hero";
import { NewsStrip } from "./news-strip";
import { SiteFooter } from "./site-footer";
import { SiteHeader, TopBar } from "./site-header";

const PATHS: Record<HomeLang, "/" | "/en" | "/ar"> = { bn: "/", en: "/en", ar: "/ar" };

/** Title and description of each language (docs/11-HOMEPAGE.md §2), with hreflang alternates. */
export function homeMetadata(lang: HomeLang): Metadata {
  const c = home[lang];
  return {
    title: { absolute: c.meta.title },
    description: c.meta.description,
    alternates: {
      canonical: PATHS[lang],
      languages: { bn: PATHS.bn, en: PATHS.en, ar: PATHS.ar, "x-default": PATHS.bn },
    },
  };
}

/**
 * The madrasa's website, redesigned (docs/11-HOMEPAGE.md): the same page in Bengali (/),
 * English (/en) and Arabic (/ar, right to left). Phase 2A: the top bar, header, sections 2 to 8
 * of §3 and the footer. Everything is rendered at build time.
 */
export function HomePage({ lang }: { lang: HomeLang }) {
  const c = home[lang];
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-surface px-5 py-3 font-bold text-primary shadow-lg focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        {c.ui.skip}
      </a>
      <TopBar lang={lang} />
      <SiteHeader lang={lang} />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero lang={lang} />
        <WorldStage lang={lang} />
        <BoardResults lang={lang} />
        <NewsStrip lang={lang} />
        <About lang={lang} />
        <Philosophy lang={lang} />
        <Founder lang={lang} />
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
