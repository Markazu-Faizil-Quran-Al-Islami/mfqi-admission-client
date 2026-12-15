import { AchievementsPage } from "@/components/site/pages/achievements";
import { pageMetadata } from "@/components/site/site-page";

export const metadata = pageMetadata("en", "achievements");

// The English achievements page (docs/plans/site-pages.md §2).
export default function Page() {
  return <AchievementsPage lang="en" />;
}
