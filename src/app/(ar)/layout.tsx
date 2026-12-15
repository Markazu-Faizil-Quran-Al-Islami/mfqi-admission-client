import type { Metadata } from "next";

import { baseMetadata, RootDocument } from "@/components/layout/root-document";
import { shareDefaults } from "@/lib/share-metadata";
import { amiri } from "@/fonts/amiri";
import { anekBangla } from "@/fonts/anek-bangla";
import { arefRuqaa, notoNaskhArabic } from "@/fonts/arabic-home";

// Public and static, like (site): never remove or weaken this line (docs/00-PERFORMANCE.md §1).
export const ensureStatic = "navigation";

export { viewport } from "@/components/layout/root-document";

// The share tags by default, so every public page has them (src/lib/share-metadata.ts).
export const metadata: Metadata = { ...baseMetadata, ...shareDefaults("ar") };

// The Arabic home page (/ar). <html lang="ar" dir="rtl">. Noto Naskh Arabic is the text face
// (preloaded); Aref Ruqaa for the name and Amiri for headings are not preloaded; Anek Bangla for
// "বাংলা", "English" and Latin text, the same declaration as every other page (one download;
// src/fonts/anek-bangla.ts, docs/00-PERFORMANCE.md §3).
export default function ArabicLayout({ children }: LayoutProps<"/">) {
  return (
    <RootDocument
      lang="ar"
      fonts={[
        notoNaskhArabic.variable,
        arefRuqaa.variable,
        amiri.variable,
        anekBangla.variable,
      ]}
    >
      {children}
    </RootDocument>
  );
}
