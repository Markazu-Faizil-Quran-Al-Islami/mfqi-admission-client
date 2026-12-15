// The eight pages of the public site, each in Bengali, English and Arabic (docs/plans/site-pages.md,
// owner 2026-12-15). One list, so the header, footer, sitemap, metadata and checks agree.

export const PAGES = ["home", "about", "departments", "achievements", "media", "gallery", "admission", "contact"] as const;
export type PageKey = (typeof PAGES)[number];

export const LANGS = ["bn", "en", "ar"] as const;
export type SiteLang = (typeof LANGS)[number];

/** Bengali has no prefix (/about); English and Arabic do (/en/about, /ar/about). */
const PREFIX: Record<SiteLang, string> = { bn: "", en: "/en", ar: "/ar" };

/** A page's address in a language: /, /en, /ar for the home page; /about, /en/about … */
export function pagePath(lang: SiteLang, page: PageKey): string {
  const path = PREFIX[lang] + (page === "home" ? "" : `/${page}`);
  return path || "/";
}

/** A content link ("about", "admission#syllabus", "home") → its address in the language. */
export function linkHref(lang: SiteLang, link: string): string {
  const [page, hash] = link.split("#");
  if (!(PAGES as readonly string[]).includes(page)) throw new Error(`Unknown page in link: ${link}`);
  return pagePath(lang, page as PageKey) + (hash ? `#${hash}` : "");
}

/** Every page in every language, for the sitemap, the budgets and the checks. */
export const ALL_PATHS: { lang: SiteLang; page: PageKey; path: string }[] = PAGES.flatMap((page) =>
  LANGS.map((lang) => ({ lang, page, path: pagePath(lang, page) })),
);
