import { International, National } from "@/components/home/achievements";
import { WorldStage } from "@/components/home/hero";
import { Receptions } from "@/components/home/press";
import type { HomeLang } from "@/lib/content";

import { SitePage } from "../site-page";
import { Years } from "../years";

/**
 * Achievements (docs/plans/site-pages.md §2): the world stage, the international and national
 * achievements and the state receptions card, as they were; then the year-by-year list, built
 * from the same cards.
 */
export function AchievementsPage({ lang }: { lang: HomeLang }) {
  return (
    <SitePage lang={lang} page="achievements">
      <WorldStage lang={lang} />
      <International lang={lang} />
      <National lang={lang} />
      <Receptions lang={lang} />
      <Years lang={lang} />
    </SitePage>
  );
}
