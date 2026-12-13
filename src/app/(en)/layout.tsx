import type { Metadata } from "next";

import { baseMetadata, RootDocument } from "@/components/layout/root-document";
import { shareDefaults } from "@/lib/share-metadata";
import { anekBangla } from "@/fonts/anek-bangla";

// Public and static, like (site): never remove or weaken this line (docs/00-PERFORMANCE.md §1).
export const ensureStatic = "navigation";

export { viewport } from "@/components/layout/root-document";

// The share tags by default, so every public page has them (src/lib/share-metadata.ts).
export const metadata: Metadata = { ...baseMetadata, ...shareDefaults("en") };

// The English home page (/en). <html lang="en" dir="ltr">.
export default function EnglishLayout({ children }: LayoutProps<"/">) {
  return (
    <RootDocument lang="en" fonts={[anekBangla.variable]}>
      {children}
    </RootDocument>
  );
}
