import { Aref_Ruqaa, Noto_Naskh_Arabic } from "next/font/google";

/**
 * The Arabic home page's own faces (DESIGN.md §4, docs/00-PERFORMANCE.md §3): Aref Ruqaa for
 * the madrasa's name and Noto Naskh Arabic for text. Imported only by the /ar layout (Phase 2A)
 * and /dev/components; never by the Bengali or English pages. Noto Naskh is the text face
 * there, so it is preloaded; the name is two lines, so Aref Ruqaa is not.
 */
export const arefRuqaa = Aref_Ruqaa({
  weight: "700",
  subsets: ["arabic"],
  display: "swap",
  preload: false,
  variable: "--font-aref-ruqaa",
});

// Variable font: one file for the weights 400–700.
export const notoNaskhArabic = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  display: "swap",
  variable: "--font-noto-naskh-arabic",
});
