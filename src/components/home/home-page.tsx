import type { Metadata } from "next";

import { home, type HomeLang } from "@/lib/content";
import { shareMetadata } from "@/lib/share-metadata";
import { structuredDataJson } from "@/lib/structured-data";

import { pagePath } from "@/lib/site-pages";

import {
  AboutGlimpse,
  AchievementsGlimpse,
  AdmissionGlimpse,
  ContactGlimpse,
  DepartmentsGlimpse,
  GalleryGlimpse,
  MediaGlimpse,
} from "./glimpses";
import { Hero } from "./hero";
import { NewsStrip } from "./news-strip";
import { Reveal } from "./reveal";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

const PATHS = { bn: pagePath("bn", "home"), en: pagePath("en", "home"), ar: pagePath("ar", "home") };

/** Title and description of each language (docs/11-HOMEPAGE.md §2), with hreflang alternates
 * and the share tags (the other two languages as alternate locales). */
export function homeMetadata(lang: HomeLang): Metadata {
  const c = home[lang];
  return {
    title: { absolute: c.meta.title },
    description: c.meta.description,
    alternates: {
      canonical: PATHS[lang],
      languages: { bn: PATHS.bn, en: PATHS.en, ar: PATHS.ar, "x-default": PATHS.bn },
    },
    ...shareMetadata({ lang, title: c.meta.title, description: c.meta.description, path: PATHS[lang], alternates: true }),
  };
}

/**
 * The home page in Bengali (/), English (/en) and Arabic (/ar, right to left): the hero, the news
 * strip and one glimpse of each page (docs/plans/site-pages.md §3; owner, 2026-12-15). The old
 * site's sections are on the seven pages, each once. Everything is rendered at build time.
 */
export function HomePage({ lang }: { lang: HomeLang }) {
  const c = home[lang];
  return (
    <>
      {/* One JSON-LD block (src/lib/structured-data.ts): data for search engines, never run. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredDataJson(lang) }} />
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-surface px-5 py-3 font-bold text-primary shadow-lg focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:px-5 focus:py-3"
      >
        {c.ui.skip}
      </a>
      <SiteHeader lang={lang} page="home" />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero lang={lang} />
        <NewsStrip lang={lang} />
        <AboutGlimpse lang={lang} />
        <DepartmentsGlimpse lang={lang} />
        <AchievementsGlimpse lang={lang} />
        <MediaGlimpse lang={lang} />
        <GalleryGlimpse lang={lang} />
        <AdmissionGlimpse lang={lang} />
        <ContactGlimpse lang={lang} />
      </main>
      <SiteFooter lang={lang} page="home" />
      <Reveal />
    </>
  );
}
