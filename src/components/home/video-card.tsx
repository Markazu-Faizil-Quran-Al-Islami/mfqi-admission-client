import { PlayIcon } from "lucide-react";
import Image from "next/image";

import { cn } from "@/lib/utils";

import { external, Flag } from "./parts";

/**
 * The video card of DESIGN.md §7 (by analogy): one link to YouTube in a new tab (docs/11-HOMEPAGE.md
 * §4); the local thumbnail (public/images/home/yt-<id>.jpg, 480×360) cut to 16:9 with a round play
 * mark and a chip on its bottom start corner; the title. The thumbnail's alt is empty: the title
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
          className="aspect-video h-auto w-full object-cover"
        />
        <span
          aria-hidden
          className="absolute start-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-band/72 text-inverse transition-colors group-hover:bg-band rtl:translate-x-1/2"
        >
          <PlayIcon className="size-6" />
        </span>
        <span
          lang={chipLang}
          className="absolute start-3 bottom-3 flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-sm font-semibold text-body"
        >
          {chipFlag && <Flag code={chipFlag} className="h-3.5 w-5" />}
          {chip}
        </span>
      </span>
      <span className="flex flex-col gap-1.5 p-5">
        <Heading className="text-2xl font-semibold text-balance text-heading group-hover:text-primary">
          {title}
        </Heading>
        {text && <span className="text-muted">{text}</span>}
      </span>
    </a>
  );
}
