import { ListVideoIcon } from "lucide-react";

import { home, homeData, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { container, external, FacebookIcon, FilterPills, sectionY, SectionHeader, withHandles, YoutubeIcon } from "./parts";
import { chip } from "./press";
import { VideoCard } from "./video-card";

/**
 * Al Fayez Media (docs/11-HOMEPAGE.md §3 row 13): the 13 playlists as link chips, the four
 * category filters (radios and CSS, as the year tabs), 24 video cards and three social cards.
 * The view counts are Bengali on all three pages, as on the old site (owner, 2026-12-12).
 */
export function Media({ lang }: { lang: HomeLang }) {
  const c = home[lang].media;
  const d = homeData.media;
  return (
    <section id="media" aria-labelledby="media-title" className="render-later border-y bg-surface">
      <div className={cn(container, sectionY, "filter flex flex-col gap-10")}>
        <SectionHeader id="media-title" label={c.label} title={c.title} text={c.text} />
        <nav aria-labelledby="playlists-label" className="flex flex-col items-center gap-4 rounded-lg bg-page p-6 text-center ring-1 ring-line">
          <p id="playlists-label" className="flex items-center justify-center gap-2.5 font-bold text-heading">
            <ListVideoIcon aria-hidden className="size-5.5 text-primary" />
            {c.playlists.label}
          </p>
          <ul className="flex flex-wrap justify-center gap-2.5">
            {c.playlists.names.map((name, i) => (
              <li key={name}>
                <a
                  href={d.playlists[i]}
                  {...external}
                  className={cn(chip, "transition-colors hover:text-primary")}
                >
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <FilterPills
          name="media-category"
          legend={c.title}
          options={c.tabs.map((label) => ({ label }))}
          twoRowsOnPhones
        />
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-6">
          {c.videos.map((video, i) => {
            const v = d.videos[i] as (typeof d.videos)[number] & { flag?: string };
            return (
              <li key={v.youtube} data-group={d.categories.indexOf(v.category)}>
                <VideoCard
                  youtube={v.youtube}
                  title={video.title}
                  chip={video.views}
                  chipLang={lang === "bn" ? undefined : "bn"}
                  chipFlag={v.flag}
                  heading="h3"
                  sizes="(max-width: 760px) calc(100vw - 32px), (max-width: 1100px) calc(50vw - 44px), 292px"
                  className="bg-page"
                />
              </li>
            );
          })}
        </ul>
        <ul className="grid gap-4 md:grid-cols-3">
          {c.social.map((card, i) => {
            const s = d.social[i];
            const BrandIcon = s.icon === "facebook" ? FacebookIcon : YoutubeIcon;
            return (
              <li key={s.href}>
                <a
                  href={s.href}
                  {...external}
                  className="group flex h-full flex-col items-center gap-3 rounded-lg bg-page p-6 text-center ring-1 ring-line"
                >
                  <BrandIcon className="size-6 text-primary" />
                  <span className="flex min-w-0 flex-col items-center gap-1">
                    <span className="text-2xl font-bold text-heading group-hover:text-primary">{card.title}</span>
                    <span className="text-muted [overflow-wrap:anywhere]">{withHandles(card.line)}</span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
