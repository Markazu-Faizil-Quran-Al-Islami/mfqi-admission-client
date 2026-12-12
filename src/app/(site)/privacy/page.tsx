import { LegalSections } from "@/components/legal/legal-sections";
import { subPageMetadata, SubPage } from "@/components/legal/sub-page";
import { legalPages, pledges } from "@/lib/content";

const page = legalPages.privacy_page;

export const metadata = subPageMetadata(page.title, "/privacy");

/**
 * The privacy policy (docs/02-SITE-STRUCTURE.md), from content/pages/legal.json, then the link to
 * /pledges in the pledges file's own words. How long applications are kept is still open
 * (docs/10-OPEN-ITEMS.md I-11): its marker is shown highlighted, and the production content gate
 * fails on it (owner, 2026-12-12).
 */
export default function PrivacyPage() {
  return (
    <SubPage title={page.title}>
      <LegalSections sections={page.sections} />
      <a
        href="/pledges"
        className="inline-flex min-h-11 items-center self-start font-bold text-primary underline underline-offset-4"
      >
        {pledges.read_link_label}
      </a>
    </SubPage>
  );
}
