import type { Metadata } from "next";

import { baseMetadata, RootDocument } from "@/components/layout/root-document";
import { anekBangla } from "@/fonts/anek-bangla";

// The public site (docs/00-PERFORMANCE.md §1). Every page under (site) must be produced at
// build time: the build fails if one reads cookies, headers, server-side search params or
// uncached data. Never remove or weaken this line.
export const ensureStatic = "navigation";

export { viewport } from "@/components/layout/root-document";

export const metadata: Metadata = baseMetadata;

// The Bengali root layout: the home page (/) and the Bengali-only public pages (/apply,
// /status, /pledges, /terms, /privacy). <html lang="bn" dir="ltr">.
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <RootDocument lang="bn" fonts={[anekBangla.variable]}>
      {children}
    </RootDocument>
  );
}
