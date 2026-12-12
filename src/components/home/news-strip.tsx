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
    <section aria-labelledby="news-label" className="border-y bg-surface">
      <div
        data-news
        className={cn(
          container,
          "news flex items-center gap-4 py-3 max-md:grid max-md:grid-cols-[minmax(0,1fr)_auto] max-md:gap-x-2 max-md:gap-y-2",
        )}
      >
        <h2
          id="news-label"
          className="shrink-0 rounded-full bg-lime px-4 py-1.5 text-md leading-normal font-bold text-on-lime max-md:col-span-2 max-md:justify-self-center"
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
