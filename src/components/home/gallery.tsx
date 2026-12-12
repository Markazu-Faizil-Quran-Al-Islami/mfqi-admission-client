import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react";
import Image from "next/image";

import { home, homeData, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { Lightbox } from "./lightbox";
import { container, sectionY, SectionHeader } from "./parts";

/** The width a tile is shown at (sizes, for next/image): four 16px-gapped columns in the 1240px
 * inside the 1304px content from 1101px, two from 761px, one on phones; a wide tile spans two. */
const tileSizes = {
  wide: "(max-width: 760px) calc(100vw - 32px), (max-width: 1100px) calc(100vw - 64px), (max-width: 1304px) calc(50vw - 40px), 612px",
  normal:
    "(max-width: 760px) calc(100vw - 32px), (max-width: 1100px) calc(50vw - 40px), (max-width: 1304px) calc(25vw - 28px), 298px",
};

/**
 * The photo gallery (docs/11-HOMEPAGE.md §3 row 14; owner, 2026-12-12): the old site's layout,
 * the first row two large pictures (16:9), then rows of four (4:3); two columns from 761px, the
 * large ones full width; one column of 4:3 on phones. The caption sits over the bottom of the
 * picture on a dark scrim, the title in lime and the line in white, as on the old site (the one
 * gradient DESIGN.md allows). Quality 90 here and in the lightbox, each `sizes` the tile's real
 * width, so the browser takes the 2x file; no picture is shown larger than its file. A tile
 * opens the lightbox. The pictures'
 * alt texts are the old site's on / and each caption's title on /en and /ar (owner, 2026-12-12).
 * The large pictures are in the closed dialog, so they load only when it opens.
 */
export function Gallery({ lang }: { lang: HomeLang }) {
  const c = home[lang];
  const g = c.gallery;
  const alt = (i: number) => (lang === "bn" ? homeData.gallery[i].alt_bn : g.items[i].title);

  const tiles = (
    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {homeData.gallery.map((photo, i) => {
        const wide = "wide" in photo && photo.wide;
        return (
          <li key={photo.src} className={cn(wide && "md:col-span-2")}>
            <figure className="relative">
              <button
                type="button"
                data-photo={i}
                className="block w-full overflow-hidden rounded-lg ring-1 ring-line transition-shadow hover:ring-2 hover:ring-primary"
              >
                <Image
                  src={photo.src}
                  alt={alt(i)}
                  width={photo.width}
                  height={photo.height}
                  quality={90}
                  sizes={wide ? tileSizes.wide : tileSizes.normal}
                  className={cn(
                    "aspect-[4/3] w-full object-cover",
                    wide && "md:aspect-video",
                    "top" in photo && photo.top && "object-[center_20%]",
                  )}
                />
              </button>
              {/* Over the picture; a click on it goes through to the button under it. */}
              <figcaption className="gallery-caption pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-0.5 rounded-b-lg px-4 pt-9 pb-3.5 text-center">
                <span className="text-md leading-snug font-bold text-lime">{g.items[i].title}</span>
                <span className="text-sm leading-snug text-inverse">{g.items[i].line}</span>
              </figcaption>
            </figure>
          </li>
        );
      })}
    </ul>
  );

  const slides = homeData.gallery.map((photo, i) => (
    <figure key={photo.src} data-slide={i} className="space-y-4 text-center">
      <Image
        src={photo.src}
        alt={alt(i)}
        width={photo.width}
        height={photo.height}
        quality={90}
        sizes="(max-width: 1240px) calc(100vw - 32px), 1100px"
        // Never larger than the file: at most its own width and height.
        style={{ maxWidth: photo.width, maxHeight: `min(72dvh, ${photo.height}px)` }}
        className="mx-auto h-auto w-full rounded-md object-contain"
      />
      <figcaption className="text-center text-body">
        {g.items[i].title} — {g.items[i].line}
      </figcaption>
    </figure>
  ));

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-title"
      className={cn(container, sectionY, "render-later flex flex-col gap-10")}
    >
      <SectionHeader id="gallery-title" label={g.label} title={g.title} text={g.text} />
      <Lightbox
        label={g.title}
        close={c.ui.close}
        previous={c.ui.previous_photo}
        next={c.ui.next_photo}
        closeIcon={<XIcon aria-hidden className="size-5" />}
        previousIcon={<ChevronLeftIcon aria-hidden className="size-5 rtl:-scale-x-100" />}
        nextIcon={<ChevronRightIcon aria-hidden className="size-5 rtl:-scale-x-100" />}
        tiles={tiles}
        slides={slides}
      />
    </section>
  );
}
