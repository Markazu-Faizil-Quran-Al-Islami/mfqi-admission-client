import { ContactPage } from "@/components/site/pages/contact";
import { pageMetadata } from "@/components/site/site-page";

export const metadata = pageMetadata("ar", "contact");

// The Arabic contact page (docs/plans/site-pages.md §2).
export default function Page() {
  return <ContactPage lang="ar" />;
}
