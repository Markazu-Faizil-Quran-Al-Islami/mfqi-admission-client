import { AchievementsPage } from "@/components/site/pages/achievements";
import { pageMetadata } from "@/components/site/site-page";

export const metadata = pageMetadata("bn", "achievements");

// The Bengali achievements page (docs/plans/site-pages.md §2).
export default function Page() {
  return <AchievementsPage lang="bn" />;
}
