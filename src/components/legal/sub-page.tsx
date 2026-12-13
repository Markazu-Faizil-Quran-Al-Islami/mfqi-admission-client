import type { Metadata } from "next";

import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import { container } from "@/components/home/parts";
import { home, site } from "@/lib/content";
import { shareMetadata } from "@/lib/share-metadata";
import { cn } from "@/lib/utils";

/** A Bengali sub-page's title: its own heading, then the madrasa's name. Its share tags use that
 * title and, as a sub-page has no description of its own, the site's Bengali description. */
export function subPageMetadata(title: string, path: `/${string}`): Metadata {
  const full = `${title} | ${site.institution.name_bn}`;
  return {
    title: { absolute: full },
    alternates: { canonical: path },
    ...shareMetadata({ lang: "bn", title: full, description: home.bn.meta.description, path }),
  };
}

/**
 * The frame of the Bengali sub-pages (/pledges, /terms, /privacy; docs/02-SITE-STRUCTURE.md): the
 * home page's top bar, header and footer without the language switch, and the page's text in a
 * reading column (DESIGN.md §5).
 */
export function SubPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <SubPageFrame>
      <article className={cn(container, "flex max-w-reading flex-col gap-10 py-16 md:py-24")}>
        <h1>{title}</h1>
        {children}
      </article>
    </SubPageFrame>
  );
}

/** The frame alone: the skip link, the header and footer of the sub-pages, and <main> (also /apply). */
export function SubPageFrame({ children, applyHref }: { children: React.ReactNode; applyHref?: string }) {
  const c = home.bn;
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-surface px-5 py-3 font-bold text-primary shadow-lg focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:px-5 focus:py-3"
      >
        {c.ui.skip}
      </a>
      <SiteHeader lang="bn" subpage applyHref={applyHref} />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter lang="bn" subpage />
    </>
  );
}
