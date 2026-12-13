import { PauseIcon, PlayIcon } from "lucide-react";

import { home, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { NewsPause } from "./news-pause";
import { container } from "./parts";

/**
 * The news strip (DESIGN.md §7, docs/11-HOMEPAGE.md §3 row 5): the label and five items on
 * --bg-surface. The items move (globals.css, .news) unless the visitor asked for reduced
 * motion, pause on hover and focus, and have a pause button; with reduced motion they are a
 * plain list. The second copy of the list only closes the loop: screen readers skip it.
 * On phones the label is centered on its own line above; the moving text takes the full width
 * below it, the pause button at the far end (owner, 2026-12-12).
 */
export function NewsStrip({ lang }: { lang: HomeLang }) {
  const c = home[lang];
  const items = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className={cn("news-list", hidden && "motion-reduce:hidden")}>
      {c.news.items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
  return (
    <section aria-labelledby="news-label" className="relative border-y bg-surface">
      {/* Phones (owner, 2026-12-13): a thin one-line strip with the moving text and the pause
          button; the label sits centered on the strip's top border, overlapping it. */}
      <div
        data-news
        className={cn(
          container,
          "news flex items-center gap-4 py-3 max-md:gap-2 max-md:pt-4 max-md:pb-2",
        )}
      >
        <h2
          id="news-label"
          className="shrink-0 rounded-full bg-lime px-4 py-1.5 text-md leading-normal font-bold text-on-lime max-md:absolute max-md:top-0 max-md:left-1/2 max-md:z-1 max-md:-translate-x-1/2 max-md:-translate-y-1/2 max-md:py-0.5 max-md:text-sm"
        >
          {c.news.label}
        </h2>
        <div className="news-viewport min-w-0 flex-1">
          <div className="news-track">
            {items(false)}
            {items(true)}
          </div>
        </div>
        <NewsPause
          pause={c.ui.pause}
          play={c.ui.play}
          pauseIcon={<PauseIcon aria-hidden />}
          playIcon={<PlayIcon aria-hidden />}
        />
      </div>
    </section>
  );
}
