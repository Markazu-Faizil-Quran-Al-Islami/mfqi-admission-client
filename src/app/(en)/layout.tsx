import type { Metadata } from "next";

import { baseMetadata, RootDocument } from "@/components/layout/root-document";
import { anekBangla } from "@/fonts/anek-bangla";

// Public and static, like (site): never remove or weaken this line (docs/00-PERFORMANCE.md §1).
export const ensureStatic = "navigation";

export { viewport } from "@/components/layout/root-document";

export const metadata: Metadata = baseMetadata;

// The English home page (/en). <html lang="en" dir="ltr">.
export default function EnglishLayout({ children }: LayoutProps<"/">) {
  return (
    <RootDocument lang="en" fonts={[anekBangla.variable]}>
      {children}
    </RootDocument>
  );
}
