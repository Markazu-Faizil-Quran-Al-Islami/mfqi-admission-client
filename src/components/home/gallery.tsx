import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react";
import Image from "next/image";

import { home, homeData, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { Lightbox } from "./lightbox";
import { container, sectionY, SectionHeader } from "./parts";

/**
 * The width a picture is drawn at (sizes, for next/image; owner, 2026-12-13). A tile is four
 * 16px-gapped columns in the 1240px inside the 1304px content from 1101px, two from 761px, one on
 * phones; a wide tile spans two. The picture covers its tile (object-fit: cover), so a picture
 * wider than the tile's shape (4:3, or 16:9 for a wide tile from 761px) is drawn at the tile's
 * height and cropped at its sides: its drawn width is the tile's width × (picture ratio / tile
 * ratio). That factor goes into "sizes", so the browser loads a file at least as wide as the
 * picture is drawn, times the screen's pixel ratio (up to the file's own width).
 */
function tileSizes(photo: { width: number; height: number }, wide: boolean) {
  const ratio = photo.width / photo.height;
  const f = (tileRatio: number) => Math.max(1, ratio / tileRatio).toFixed(3);
  const phone = f(4 / 3);
  const desk = wide ? f(16 / 9) : f(4 / 3);
  const w = (width: string, factor: string) =>
    factor === "1.000" ? `calc(${width})` : `calc((${width}) * ${factor})`;
  return wide
    ? `(max-width: 760px) ${w("100vw - 32px", phone)}, (max-width: 1100px) ${w("100vw - 64px", desk)}, (max-width: 1304px) ${w("50vw - 40px", desk)}, ${Math.ceil(612 * Number(desk))}px`
    : `(max-width: 760px) ${w("100vw - 32px", phone)}, (max-width: 1100px) ${w("50vw - 40px", desk)}, (max-width: 1304px) ${w("25vw - 28px", desk)}, ${Math.ceil(298 * Number(desk))}px`;
}

/**
 * The photo gallery (docs/11-HOMEPAGE.md §3 row 14; owner, 2026-12-12): the old site's layout,
 * the first row two large pictures (16:9), then rows of four (4:3); two columns from 761px, the
 * large ones full width; one column of 4:3 on phones. The caption sits over the very bottom of
 * the picture on a short dark scrim (globals.css, .gallery-caption; owner, 2026-12-13), the title
 * and the line white, start-aligned; the rest of the picture is untouched. Quality 90 here and in
 * the lightbox, each `sizes` the picture's real drawn width (tileSizes); no picture is shown
 * larger than its file. A tile opens the lightbox. The pictures'
 * alt texts are the old site's on / and each caption's title on /en and /ar (owner, 2026-12-12).
 * The large pictures are in the closed dialog, so they load only when it opens.
 */
/**
 * Two Bengali titles that took two lines in the four-column grid (owner, 2026-12-13, fifth
 * round): from 1101px their text is as large as fits one line in the tile, 13px at least, 15px at
 * most. The value is the title's width per 1px of font size (measured); 100cqi is the tile's
 * width (each figure is a size container), less the caption's 32px of padding and 2px to spare.
 */
const BN_ONE_LINE: Record<number, number> = { 2: 17.784, 8: 19.611 };

export function Gallery({ lang }: { lang: HomeLang }) {
  const c = home[lang];
  const g = c.gallery;
  const alt = (i: number) => (lang === "bn" ? homeData.gallery[i].alt_bn : g.items[i].title);

  const tiles = (
    <ul data-reveal-group className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {homeData.gallery.map((photo, i) => {
        const wide = "wide" in photo && photo.wide;
        return (
          <li data-reveal key={photo.src} className={cn(wide && "md:col-span-2")}>
            <figure className="relative @container">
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
                  sizes={tileSizes(photo, Boolean(wide))}
                  // The gallery opens its page (owner, 2026-12-15): its first picture is the page's
                  // LCP. Only that one loads at once: an eager second picture shared the phone's
                  // bandwidth with it (LCP 2.07 s, D6-15).
                  loading={i === 0 ? "eager" : undefined}
                  fetchPriority={i === 0 ? "high" : undefined}
                  className={cn(
                    "aspect-[4/3] w-full object-cover",
                    wide && "md:aspect-video",
                    "top" in photo && photo.top && "object-[center_20%]",
                  )}
                />
              </button>
              {/* Over the picture; a click on it goes through to the button under it. */}
              <figcaption className="gallery-caption pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-0.5 rounded-b-lg px-4 pt-6 pb-3 text-start">
                <span
                  style={lang === "bn" && BN_ONE_LINE[i] ? ({ "--gk": BN_ONE_LINE[i] } as React.CSSProperties) : undefined}
                  className={cn(
                    "text-md leading-snug font-bold text-inverse",
                    lang === "bn" && BN_ONE_LINE[i] && "lg:[font-size:clamp(13px,calc((100cqi_-_34px)/var(--gk)),15px)]",
                  )}
                >
                  {g.items[i].title}
                </span>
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
      {/* The lead line on two balanced lines from 761px (owner, 2026-12-13): one line it is
          815px to 1235px wide, so 704px gives two in all three languages. */}
      <SectionHeader
        id="gallery-title"
        label={g.label}
        title={g.title}
        text={g.text}
        className="md:[&>p]:max-w-176"
      />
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
