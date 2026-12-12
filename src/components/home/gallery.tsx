import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react";
import Image from "next/image";

import { home, homeData, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { Lightbox } from "./lightbox";
import { container, sectionY, SectionHeader } from "./parts";

/**
 * The photo gallery (docs/11-HOMEPAGE.md §3 row 14): ten photo tiles, the caption below each
 * picture (DESIGN.md §7), the first two two columns wide. A tile opens the lightbox. The pictures'
 * alt texts are the old site's on / and each caption's title on /en and /ar (owner, 2026-12-12).
 * The large pictures are in the closed dialog, so they load only when it opens.
 */
export function Gallery({ lang }: { lang: HomeLang }) {
  const c = home[lang];
  const g = c.gallery;
  const alt = (i: number) => (lang === "bn" ? homeData.gallery[i].alt_bn : g.items[i].title);

  const tiles = (
    <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {homeData.gallery.map((photo, i) => (
        <li key={photo.src} className={cn("wide" in photo && photo.wide && "md:col-span-2")}>
          <figure className="flex flex-col gap-3">
            <button
              type="button"
              data-photo={i}
              className="block overflow-hidden rounded-lg ring-1 ring-line transition-colors hover:ring-2 hover:ring-primary"
            >
              <Image
                src={photo.src}
                alt={alt(i)}
                width={photo.width}
                height={photo.height}
                sizes={
                  "wide" in photo && photo.wide
                    ? "(max-width: 760px) calc(100vw - 32px), (max-width: 1100px) calc(100vw - 64px), 776px"
                    : "(max-width: 760px) calc(100vw - 32px), (max-width: 1100px) calc(50vw - 44px), 376px"
                }
                className={cn(
                  "aspect-[4/3] w-full object-cover lg:aspect-auto lg:h-82",
                  "wide" in photo && photo.wide && "md:aspect-[16/9] lg:aspect-auto",
                  "top" in photo && photo.top && "object-top",
                )}
              />
            </button>
            <figcaption className="flex flex-col gap-1">
              <span className="text-2xl font-semibold text-heading">{g.items[i].title}</span>
              <span className="text-muted">{g.items[i].line}</span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );

  const slides = homeData.gallery.map((photo, i) => (
    <figure key={photo.src} data-slide={i} className="space-y-4 text-center">
      <Image
        src={photo.src}
        alt={alt(i)}
        width={photo.width}
        height={photo.height}
        sizes="(max-width: 1240px) calc(100vw - 32px), 1100px"
        className="mx-auto h-auto max-h-[72dvh] w-auto max-w-full rounded-md object-contain"
      />
      <figcaption className="text-body">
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
