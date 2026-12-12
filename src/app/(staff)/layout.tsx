import type { Metadata } from "next";

import { baseMetadata, RootDocument } from "@/components/layout/root-document";
import { site } from "@/lib/content";
import { anekBangla } from "@/fonts/anek-bangla";

export { viewport } from "@/components/layout/root-document";

export const metadata: Metadata = {
  ...baseMetadata,
  title: { default: site.institution.name_bn, template: `%s | ${site.institution.name_bn}` },
  robots: { index: false, follow: false },
};

// The Bengali root layout of the staff side: /dev/components now, the admin from Phase 5.
// Not under ensureStatic: the admin reads the session on every request.
export default function StaffLayout({ children }: LayoutProps<"/">) {
  return (
    <RootDocument lang="bn" fonts={[anekBangla.variable]}>
      {children}
    </RootDocument>
  );
}
