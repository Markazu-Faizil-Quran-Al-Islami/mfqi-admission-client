import type { Metadata } from "next";

import { home, site, type HomeLang } from "@/lib/content";

/**
 * The share preview of every public page (owner, 2026-12-13): Open Graph and Twitter card tags
 * with the madrasa's logo, so a link shared on WhatsApp, Facebook or elsewhere shows it. Only
 * words the pages already have: each page's own title and description, and the madrasa's name
 * for the site name and the image's alt. The image address becomes absolute through
 * metadataBase (src/lib/site-url.ts; https://mfqi.org in Production). Staff and dev pages do not
 * use this.
 */

/** public/images/brand/share.jpg: the logo centered on white, made once with sharp. */
export const SHARE_IMAGE = { url: "/images/brand/share.jpg", width: 1200, height: 630 } as const;

const LOCALE: Record<HomeLang, string> = { bn: "bn_BD", en: "en_US", ar: "ar_AR" };
const NAME: Record<HomeLang, string> = {
  bn: site.institution.name_bn,
  en: site.institution.name_en,
  ar: site.institution.name_ar,
};
const HOME_PATH: Record<HomeLang, "/" | "/en" | "/ar"> = { bn: "/", en: "/en", ar: "/ar" };

export function shareMetadata({
  lang,
  title,
  description,
  path,
  alternates = false,
}: {
  lang: HomeLang;
  title: string;
  description: string;
  path: string;
  /** The home pages name the other two languages as alternate locales */
  alternates?: boolean;
}): Pick<Metadata, "openGraph" | "twitter"> {
  const image = { ...SHARE_IMAGE, alt: NAME[lang] };
  return {
    openGraph: {
      type: "website",
      siteName: NAME[lang],
      locale: LOCALE[lang],
      ...(alternates && {
        alternateLocale: (Object.keys(LOCALE) as HomeLang[]).filter((l) => l !== lang).map((l) => LOCALE[l]),
      }),
      url: path,
      title,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/** The default for a public layout, so a later public page has the share tags too. */
export function shareDefaults(lang: HomeLang): Pick<Metadata, "openGraph" | "twitter"> {
  const c = home[lang];
  return shareMetadata({ lang, title: c.meta.title, description: c.meta.description, path: HOME_PATH[lang] });
}
