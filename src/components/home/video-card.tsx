import Image from "next/image";

import { cn } from "@/lib/utils";

import { external, Flag, PlayBadge } from "./parts";

/**
 * The video card of DESIGN.md §7 (by analogy): one link to YouTube in a new tab (docs/11-HOMEPAGE.md
 * §4); the local thumbnail (public/images/home/yt-<id>.jpg, 480×360) cut to 16:9 with a round play
 * button (PlayBadge) and a chip on its bottom start corner; the title. The thumbnail's alt is empty: the title
 * names the video (owner, 2026-12-12).
 */
export function VideoCard({
  youtube,
  title,
  text,
  chip,
  chipLang,
  chipFlag,
  heading: Heading = "h4",
  sizes,
  className,
  eager,
}: {
  youtube: string;
  title: string;
  /** A line under the title (the press reports) */
  text?: string;
  chip: string;
  /** The view counts are Bengali on all three pages, as on the old site */
  chipLang?: "bn";
  chipFlag?: string;
  heading?: "h3" | "h4";
  /** The width the thumbnail is shown at, for next/image */
  sizes: string;
  className?: string;
  /** On the first screen of its page: loaded at once (not lazy); "high" also asks for it first,
   * for the page's largest picture (its LCP; next/image docs, loading and fetchPriority) */
  eager?: boolean | "high";
}) {
  return (
    <a
      href={`https://www.youtube.com/watch?v=${youtube}`}
      {...external}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-lg bg-surface ring-1 ring-line",
        className,
      )}
    >
      <span className="relative block">
        <Image
          src={`/images/home/yt-${youtube}.jpg`}
          alt=""
          width={480}
          height={360}
          sizes={sizes}
          loading={eager ? "eager" : undefined}
          fetchPriority={eager === "high" ? "high" : undefined}
          className="aspect-video h-auto w-full object-cover"
        />
        <PlayBadge />
        <span
          lang={chipLang}
          className="absolute start-3 bottom-3 flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-sm font-semibold text-body"
        >
          {chipFlag && <Flag code={chipFlag} className="h-3.5 w-5" />}
          {chip}
        </span>
      </span>
      {/* Start-aligned, wrapped naturally; the title 15px, 14px from 1101px where the cards are
          narrow (owner, 2026-12-13): one or two lines from 1225px in Bengali, 1270px in English,
          everywhere in Arabic; below that, at 1101px+, a few take three. */}
      <span className="flex flex-col items-start gap-1.5 p-5 text-start">
        <Heading className="text-md leading-snug font-semibold text-heading group-hover:text-primary lg:text-sm">
          {title}
        </Heading>
        {text && <span className="text-muted">{text}</span>}
      </span>
    </a>
  );
}
