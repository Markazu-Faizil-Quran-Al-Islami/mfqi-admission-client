import { AdmissionPage } from "@/components/site/pages/admission";
import { pageMetadata } from "@/components/site/site-page";

export const metadata = pageMetadata("en", "admission");

// The English admission page (docs/plans/site-pages.md §2).
export default function Page() {
  return <AdmissionPage lang="en" />;
}
