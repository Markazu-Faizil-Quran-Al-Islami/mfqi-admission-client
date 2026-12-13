// Structured data for the three home pages (owner, 2026-12-13, search visibility): one JSON-LD
// graph per page, a WebSite and the EducationalOrganization, built only from facts the content
// already holds. No word or number is written here: names, address, phones, email, map, links and
// the founding year all come from content/.
import { home, homeData, site, type HomeLang } from "@/lib/content";
import { toEn } from "@/lib/digits";
import { siteUrl } from "@/lib/site-url";

const PATHS: Record<HomeLang, string> = { bn: "/", en: "/en", ar: "/ar" };
const LANGS: HomeLang[] = ["bn", "en", "ar"];
/** The short name the owner gave for search (2026-12-13); it is in every home title. */
export const SHORT_NAME = "MFQI";

const abs = (p: string) => new URL(p, siteUrl).href;

/** The madrasa's name as each page's title gives it, before " (MFQI)". */
export const nameIn = (lang: HomeLang) => home[lang].meta.title.split(` (${SHORT_NAME})`)[0];

/** The founding year from the Bengali description ("২০১৪ সালে প্রতিষ্ঠিত"). */
function foundingYear(): string {
  const year = home.bn.meta.description.match(/([০-৯]{4}) সালে প্রতিষ্ঠিত/)?.[1];
  if (!year) throw new Error("structured data: no founding year in content/home/bn.json → meta.description");
  return toEn(year);
}

/** The postal code at the end of the Bengali address ("ঢাকা-১২১৬"). */
function postalCode(): string {
  const code = home.bn.topbar.address.match(/-([০-৯]{4})$/)?.[1];
  if (!code) throw new Error("structured data: no postal code in content/home/bn.json → topbar.address");
  return toEn(code);
}

/** The map of the contact section: its link without the embed switch, and its coordinates. */
function map() {
  const embed = new URL(homeData.contact.map);
  const [latitude, longitude] = (embed.searchParams.get("ll") ?? "").split(",").map(Number);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) throw new Error("structured data: no ll= in the contact map");
  embed.searchParams.delete("output");
  return { link: embed.href, latitude, longitude };
}

export function structuredData(lang: HomeLang) {
  const others = LANGS.filter((l) => l !== lang).map(nameIn);
  const alternateName = [SHORT_NAME, ...others];
  const org = abs("/") + "#organization";
  const m = map();
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": abs(PATHS[lang]) + "#website",
        name: nameIn(lang),
        alternateName,
        url: abs(PATHS[lang]),
        inLanguage: lang,
        publisher: { "@id": org },
      },
      {
        "@type": "EducationalOrganization",
        "@id": org,
        name: nameIn(lang),
        alternateName,
        url: abs("/"),
        logo: abs(site.brand.logo),
        image: abs("/images/brand/share.jpg"),
        foundingDate: foundingYear(),
        address: {
          "@type": "PostalAddress",
          streetAddress: home[lang].topbar.address,
          postalCode: postalCode(),
          addressCountry: "BD",
        },
        geo: { "@type": "GeoCoordinates", latitude: m.latitude, longitude: m.longitude },
        hasMap: m.link,
        telephone: homeData.contact.phones.map((p) => `+88${p}`),
        email: site.institution.email,
        // The madrasa's own pages in the footer; the founder's own page is a person's, not the madrasa's.
        sameAs: homeData.footer.social.filter((k) => !k.startsWith("founder_")).map((k) => site.social[k]),
      },
    ],
  };
}

/** The JSON for a <script type="application/ld+json">: "<" escaped so no text can close the tag. */
export const structuredDataJson = (lang: HomeLang) => JSON.stringify(structuredData(lang)).replace(/</g, "\\u003c");
