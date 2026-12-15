import { AdmissionPage } from "@/components/site/pages/admission";
import { pageMetadata } from "@/components/site/site-page";

export const metadata = pageMetadata("ar", "admission");

// The Arabic admission page (docs/plans/site-pages.md §2).
export default function Page() {
  return <AdmissionPage lang="ar" />;
}
