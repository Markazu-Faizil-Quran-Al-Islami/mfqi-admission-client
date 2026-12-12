import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/site-url";

const url = (path: string) => new URL(path, siteUrl).href;

/** The three home pages are one page in three languages: each names the others (hreflang). */
const homeLanguages = { bn: url("/"), en: url("/en"), ar: url("/ar"), "x-default": url("/") };

/**
 * The public pages that exist (docs/02-SITE-STRUCTURE.md). /apply and /status join in their own
 * phases (owner, 2026-12-12). No lastModified: a date would make the file change on every build
 * without the pages changing. Prerendered at build time.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: url("/"), alternates: { languages: homeLanguages } },
    { url: url("/en"), alternates: { languages: homeLanguages } },
    { url: url("/ar"), alternates: { languages: homeLanguages } },
    { url: url("/pledges") },
    { url: url("/terms") },
    { url: url("/privacy") },
  ];
}
