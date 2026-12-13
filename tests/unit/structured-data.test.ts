import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

// Built as Production builds it (NEXT_PUBLIC_SITE_URL), so every address is the live one.
type Mod = typeof import("@/lib/structured-data");
let sd: Mod;
beforeAll(async () => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://mfqi.org");
  vi.resetModules();
  sd = await import("@/lib/structured-data");
});
afterAll(() => vi.unstubAllEnvs());

const LANGS = ["bn", "en", "ar"] as const;
const https = /^https:\/\/[^/\s]+\//;

describe("structured data of the home pages (owner, 2026-12-13)", () => {
  it.each(LANGS)("%s: a WebSite and the EducationalOrganization, in the page's language", (lang) => {
    const parsed = JSON.parse(sd.structuredDataJson(lang));
    expect(parsed["@context"]).toBe("https://schema.org");
    const [site, org] = parsed["@graph"];
    expect(site["@type"]).toBe("WebSite");
    expect(org["@type"]).toBe("EducationalOrganization");
    expect(site.name).toBe(sd.nameIn(lang));
    expect(site.inLanguage).toBe(lang);
    const others = LANGS.filter((l) => l !== lang).map(sd.nameIn);
    expect(site.alternateName).toEqual(["MFQI", ...others]);
    expect(org.alternateName).toEqual(["MFQI", ...others]);
    expect(site.url).toBe(lang === "bn" ? "https://mfqi.org/" : `https://mfqi.org/${lang}`);
    for (const key of ["url", "logo", "image", "hasMap"]) expect(org[key], key).toMatch(https);
    expect(org.foundingDate).toBe("2014");
    expect(org.address).toMatchObject({ "@type": "PostalAddress", postalCode: "1216", addressCountry: "BD" });
    expect(org.geo).toEqual({ "@type": "GeoCoordinates", latitude: 23.7900004, longitude: 90.3424628 });
    expect(org.hasMap).not.toContain("output=embed");
    for (const t of org.telephone) expect(t).toMatch(/^\+8801[3-9]\d{8}$/);
    expect(org.email).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]+$/);
    expect(org.sameAs.length).toBeGreaterThan(0);
    for (const u of org.sameAs) expect(u).toMatch(/^https:\/\/www\.(facebook|youtube)\.com\//);
  });

  it("names the madrasa as each title does: name, then (MFQI)", () => {
    expect(sd.nameIn("bn")).toBe("মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা");
    expect(sd.nameIn("en")).toBe("Markazu Faizil Quran Al-Islami Dhaka");
    expect(sd.nameIn("ar")).toBe("مركز فيض القرآن الإسلامي دكا");
  });

  it("escapes < so no text can close the script tag", () => {
    for (const lang of LANGS) expect(sd.structuredDataJson(lang)).not.toContain("<");
  });
});
