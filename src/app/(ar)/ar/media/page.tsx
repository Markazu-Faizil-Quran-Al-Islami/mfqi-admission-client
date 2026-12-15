import { MediaPage } from "@/components/site/pages/media";
import { pageMetadata } from "@/components/site/site-page";

export const metadata = pageMetadata("ar", "media");

// The Arabic media page (docs/plans/site-pages.md §2).
export default function Page() {
  return <MediaPage lang="ar" />;
}
