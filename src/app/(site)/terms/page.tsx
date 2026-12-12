import { LegalSections } from "@/components/legal/legal-sections";
import { subPageMetadata, SubPage } from "@/components/legal/sub-page";
import { legalPages } from "@/lib/content";

const page = legalPages.terms_page;

export const metadata = subPageMetadata(page.title, "/terms");

/** The terms (docs/02-SITE-STRUCTURE.md), from content/pages/legal.json; links to /pledges. */
export default function TermsPage() {
  return (
    <SubPage title={page.title}>
      <LegalSections sections={page.sections} />
    </SubPage>
  );
}
