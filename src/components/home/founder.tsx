import { PhoneIcon, PlayIcon } from "lucide-react";
import Image from "next/image";

import { SectionLabel } from "@/components/ui/section-label";
import { buttonVariants } from "@/components/ui/button-variants";
import { home, homeData, site, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { container, external, Icon, Rich, sectionY } from "./parts";

/**
 * The founder (docs/11-HOMEPAGE.md §3 row 8; order by the owner, 2026-12-12; DESIGN.md §7): the
 * photo, the quote under it and the biography under the quote, at the photo's width; beside them
 * the label, the name, four role lines (the fourth with his phone and email), the three links and
 * the book card. On phones: photo, quote, biography, then the rest. Then his sermons, four video
 * cards that open YouTube in a new tab (§4).
 */
export function Founder({ lang }: { lang: HomeLang }) {
  const c = home[lang].founder;
  const d = homeData.founder;
  return (
    <section
      id="founder"
      aria-labelledby="founder-title"
      className={cn(container, sectionY, "render-later flex flex-col gap-16")}
    >
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="flex flex-col gap-6">
          <Image
            src={d.photo.src}
            alt={c.name}
            width={d.photo.width}
            height={d.photo.height}
            sizes="(max-width: 1100px) 100vw, 470px"
            // In dark mode the white of the photo gets the 1px outline; it is never dimmed.
            className="h-auto w-full rounded-lg dark:ring-1 dark:ring-line"
          />
          <blockquote className="border-s-4 border-lime ps-4 text-xl font-medium text-heading">
            <p>{c.quote}</p>
          </blockquote>
          <p>{c.bio}</p>
        </div>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <SectionLabel>{c.label}</SectionLabel>
            <h2 id="founder-title">{c.name}</h2>
          </div>
          <ul className="flex flex-col gap-3">
            {c.roles.map((role, i) => (
              <li key={role} className="flex gap-3">
                <Icon name={d.role_icons[i]} className="mt-0.5 size-5" />
                <span>{role}</span>
              </li>
            ))}
            <li className="flex gap-3">
              <PhoneIcon aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
              <span>
                <Rich runs={c.contact} />
              </span>
            </li>
          </ul>
          <ul className="flex flex-wrap gap-3">
            {d.buttons.map((key, i) => (
              <li key={key}>
                <a href={site.social[key]} {...external} className={buttonVariants({ variant: "outline" })}>
                  {i === 0 && <PlayIcon aria-hidden />}
                  {c.buttons[i]}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-start gap-6 rounded-lg bg-surface p-6 ring-1 ring-line">
            <Image
              src={d.book_cover.src}
              alt="" // the title is the heading beside it
              width={d.book_cover.width}
              height={d.book_cover.height}
              sizes="96px"
              className="h-auto w-24 shrink-0 rounded-sm ring-1 ring-line"
            />
            <div className="flex min-w-0 flex-[1_1_220px] flex-col gap-2">
              <p className="self-start rounded-full bg-surface-muted px-3 py-1 text-sm font-semibold">
                {c.book.tag}
              </p>
              <h3 className="text-2xl">{c.book.title}</h3>
              <p className="text-muted">{c.book.publisher}</p>
              <ul className="flex flex-wrap gap-2">
                {d.shops.map((shop) => (
                  <li key={shop.href}>
                    <a
                      href={shop.href}
                      {...external}
                      lang="en"
                      translate="no"
                      className="inline-flex min-h-11 items-center rounded-full bg-surface-muted px-4 font-medium text-body transition-colors hover:text-primary"
                    >
                      {shop.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
      <Sermons lang={lang} />
    </section>
  );
}

/** The video card of DESIGN.md §7 (by analogy): one link; the picture with a round play mark and
 * a chip; the title. */
function Sermons({ lang }: { lang: HomeLang }) {
  const c = home[lang].founder.sermons;
  const d = homeData.founder.sermons;
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div className="flex flex-col gap-2">
          <SectionLabel>{c.label}</SectionLabel>
          <h3>{c.title}</h3>
        </div>
        <a
          href={d.all}
          {...external}
          className="inline-flex min-h-11 items-center gap-2 font-bold text-primary underline-offset-4 hover:underline"
        >
          {c.all}
        </a>
      </div>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] gap-6">
        {c.videos.map((video, i) => (
          <li key={d.videos[i]} className="flex">
            <a
              href={`https://www.youtube.com/watch?v=${d.videos[i]}`}
              {...external}
              className="group flex flex-1 flex-col overflow-hidden rounded-lg bg-surface ring-1 ring-line"
            >
              <span className="relative block">
                <Image
                  src={`/images/home/yt-${d.videos[i]}.jpg`}
                  alt=""
                  width={480}
                  height={360}
                  sizes="(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 290px"
                  className="aspect-video h-auto w-full object-cover"
                />
                <span
                  aria-hidden
                  className="absolute start-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-band/72 text-inverse transition-colors group-hover:bg-band rtl:translate-x-1/2"
                >
                  <PlayIcon className="size-6" />
                </span>
                <span className="absolute start-3 bottom-3 rounded-full bg-surface px-3 py-1 text-sm font-semibold text-body">
                  {video.chip}
                </span>
              </span>
              <h4 className="p-5 text-2xl font-semibold text-balance text-heading group-hover:text-primary">
                {video.title}
              </h4>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
