import { AboutPage } from "@/components/site/pages/about";
import { pageMetadata } from "@/components/site/site-page";

export const metadata = pageMetadata("en", "about");

// The English about page (docs/plans/site-pages.md §2).
export default function Page() {
  return <AboutPage lang="en" />;
}
