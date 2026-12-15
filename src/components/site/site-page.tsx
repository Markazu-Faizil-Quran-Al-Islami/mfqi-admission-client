import type { Metadata } from "next";
import { ChevronRightIcon } from "lucide-react";

import { container } from "@/components/home/parts";
import { Reveal } from "@/components/home/reveal";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import { home, siteText, type HomeLang } from "@/lib/content";
import { shareMetadata } from "@/lib/share-metadata";
import { PAGES, pagePath, type PageKey } from "@/lib/site-pages";
import { cn } from "@/lib/utils";

export type InnerPage = Exclude<PageKey, "home">;

/** The page's name in the menu ("পরিচিতি", "About", "عن المركز"). */
export const pageLabel = (lang: HomeLang, page: PageKey) => home[lang].nav[PAGES.indexOf(page)];

/**
 * A page's title, description, canonical address, its two other languages (x-default Bengali) and
 * share tags (docs/plans/site-pages.md §8). The title is the page's menu name, then the madrasa's
 * name as the home page's title gives it ("… ঢাকা (MFQI)").
 */
export function pageMetadata(lang: HomeLang, page: InnerPage): Metadata {
  const name = home[lang].meta.title.split(" | ")[0];
  const title = `${pageLabel(lang, page)} | ${name}`;
  const description = siteText[lang].pages[page].description;
  const path = pagePath(lang, page);
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: path,
      languages: {
        bn: pagePath("bn", page),
        en: pagePath("en", page),
        ar: pagePath("ar", page),
        "x-default": pagePath("bn", page),
      },
    },
    ...shareMetadata({ lang, title, description, path, alternates: true }),
  };
}

/**
 * The frame of every site page but the home page: the skip link, the header with this page marked,
 * the page header, the page's sections, the footer and the scroll entrance.
 */
export function SitePage({ lang, page, children }: { lang: HomeLang; page: InnerPage; children: React.ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-surface px-5 py-3 font-bold text-primary shadow-lg focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:px-5 focus:py-3"
      >
        {home[lang].ui.skip}
      </a>
      <SiteHeader lang={lang} page={page} />
      <main id="main" tabIndex={-1} className="outline-none">
        <PageHeader lang={lang} page={page} />
        {children}
      </main>
      <SiteFooter lang={lang} page={page} />
      <Reveal />
    </>
  );
}

/**
 * The page header (docs/plans/site-pages.md §2): a light band on --bg-surface with a line below it,
 * centered: the breadcrumb (the menu's own words), the H1 (the page's menu name) and one intro
 * line. No section label (DESIGN.md §4 keeps labels for the old site's text), not the dark band
 * (DESIGN.md §8 keeps it for the hero, the admission band and the footer).
 */
function PageHeader({ lang, page }: { lang: HomeLang; page: InnerPage }) {
  const t = siteText[lang];
  const label = pageLabel(lang, page);
  return (
    <div className="border-b bg-surface">
      <div className={cn(container, "flex flex-col items-center gap-3 py-10 text-center text-balance md:py-14")}>
        <nav aria-label={t.breadcrumb}>
          <ol className="flex flex-wrap items-center justify-center gap-x-1.5 text-md text-muted">
            <li>
              <a
                href={pagePath(lang, "home")}
                className="inline-flex min-h-11 items-center rounded-sm px-1 font-medium text-primary underline-offset-4 hover:underline"
              >
                {pageLabel(lang, "home")}
              </a>
            </li>
            <li aria-hidden>
              <ChevronRightIcon className="size-4 rtl:-scale-x-100" />
            </li>
            <li aria-current="page" className="px-1 font-semibold text-heading">
              {label}
            </li>
          </ol>
        </nav>
        <h1>{label}</h1>
        <p className="max-w-header text-xl text-muted">{t.pages[page].intro}</p>
      </div>
    </div>
  );
}
