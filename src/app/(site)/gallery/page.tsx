import { GalleryPage } from "@/components/site/pages/gallery";
import { pageMetadata } from "@/components/site/site-page";

export const metadata = pageMetadata("bn", "gallery");

// The Bengali gallery page (docs/plans/site-pages.md §2).
export default function Page() {
  return <GalleryPage lang="bn" />;
}
