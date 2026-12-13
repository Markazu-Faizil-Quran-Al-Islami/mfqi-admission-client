import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/site-url";

const url = (path: string) => new URL(path, siteUrl).href;

/** The three home pages are one page in three languages: each names the others (hreflang). */
const homeLanguages = { bn: url("/"), en: url("/en"), ar: url("/ar"), "x-default": url("/") };

/**
 * The public pages that exist (docs/02-SITE-STRUCTURE.md). /apply joined in Phase 3; /status joins
 * in its own phase (owner, 2026-12-12); /apply/success is never listed. No lastModified: a date would make the file change on every build
 * without the pages changing. Prerendered at build time.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: url("/"), alternates: { languages: homeLanguages } },
    { url: url("/en"), alternates: { languages: homeLanguages } },
    { url: url("/ar"), alternates: { languages: homeLanguages } },
    { url: url("/apply") },
    { url: url("/pledges") },
    { url: url("/terms") },
    { url: url("/privacy") },
  ];
}
