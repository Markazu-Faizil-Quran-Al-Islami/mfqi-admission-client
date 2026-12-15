import type { MetadataRoute } from "next";

import { ALL_PATHS, pagePath, type PageKey } from "@/lib/site-pages";
import { siteUrl } from "@/lib/site-url";

const url = (path: string) => new URL(path, siteUrl).href;

/** Each page of the site is one page in three languages: each names the others (hreflang). */
const languages = (page: PageKey) => ({
  bn: url(pagePath("bn", page)),
  en: url(pagePath("en", page)),
  ar: url(pagePath("ar", page)),
  "x-default": url(pagePath("bn", page)),
});

/**
 * The public pages that exist (docs/02-SITE-STRUCTURE.md). /apply joined in Phase 3; /status joins
 * in its own phase (owner, 2026-12-12); the 24 pages of the site joined on 2026-12-15
 * (docs/plans/site-pages.md §8); /apply/success is never listed. No lastModified: a date would make the file change on every build
 * without the pages changing. Prerendered at build time.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...ALL_PATHS.map(({ page, path }) => ({ url: url(path), alternates: { languages: languages(page) } })),
    { url: url("/apply") },
    { url: url("/pledges") },
    { url: url("/terms") },
    { url: url("/privacy") },
  ];
}
