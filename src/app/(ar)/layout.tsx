import type { Metadata } from "next";

import { baseMetadata, RootDocument } from "@/components/layout/root-document";
import { amiri } from "@/fonts/amiri";
import { anekBanglaQuiet } from "@/fonts/anek-bangla";
import { arefRuqaa, notoNaskhArabic } from "@/fonts/arabic-home";

// Public and static, like (site): never remove or weaken this line (docs/00-PERFORMANCE.md §1).
export const ensureStatic = "navigation";

export { viewport } from "@/components/layout/root-document";

export const metadata: Metadata = baseMetadata;

// The Arabic home page (/ar). <html lang="ar" dir="rtl">. Noto Naskh Arabic is the text face
// (preloaded); Aref Ruqaa for the name and Amiri for headings are not preloaded; Anek Bangla
// only for "বাংলা", "English" and Latin text, not preloaded (docs/00-PERFORMANCE.md §3).
export default function ArabicLayout({ children }: LayoutProps<"/">) {
  return (
    <RootDocument
      lang="ar"
      fonts={[
        notoNaskhArabic.variable,
        arefRuqaa.variable,
        amiri.variable,
        anekBanglaQuiet.variable,
      ]}
    >
      {children}
    </RootDocument>
  );
}
