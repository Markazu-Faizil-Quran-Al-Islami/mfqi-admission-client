import { PhoneIcon, PlayIcon } from "lucide-react";
import Image from "next/image";

import { SectionLabel } from "@/components/ui/section-label";
import { buttonVariants } from "@/components/ui/button-variants";
import { home, homeData, site, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { container, external, Icon, Rich, sectionY, withHandles } from "./parts";
import { VideoCard } from "./video-card";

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
  // The fourth line's runs: the label, the phone and " · ", then the email (its own line on phones).
  const contact = c.contact;
  const emailAt = contact.findIndex((run) => run.link === "founder_email");
  return (
    <section
      id="founder"
      aria-labelledby="founder-title"
      className={cn(container, sectionY, "render-later flex flex-col gap-16")}
    >
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div data-reveal className="flex flex-col gap-6 text-center">
          <Image
            src={d.photo.src}
            alt={c.name}
            width={d.photo.width}
            height={d.photo.height}
            sizes="(max-width: 1100px) 100vw, 490px"
            // In dark mode the white of the photo gets the 1px outline; it is never dimmed.
            className="h-auto w-full rounded-lg dark:ring-1 dark:ring-line"
          />
          <blockquote className="border-s-4 border-lime ps-4 text-xl font-medium text-heading">
            <p>{c.quote}</p>
          </blockquote>
          <p>{c.bio}</p>
        </div>
        <div data-reveal className="flex flex-col gap-6">
          <div className="flex flex-col items-center gap-2 text-center">
            <SectionLabel>{c.label}</SectionLabel>
            <h2 id="founder-title">{c.name}</h2>
          </div>
          {/* Desktop: each line as it was (icon, role — institution), centered. Phones (owner,
              2026-12-12, second round): a centered block per line: the icon on top, the role, then
              the institution; the line is split at its dash, and the dash is not shown. The fourth:
              the icon, the label, the phone number with " ·", then the email on its own line. */}
          <ul className="flex flex-col gap-3 max-md:gap-5">
            {c.roles.map((role, i) => {
              const [title, place] = role.split(" — ");
              return (
                <li key={role} className="flex justify-center gap-3 text-center max-md:flex-col max-md:items-center max-md:gap-1">
                  <Icon name={d.role_icons[i]} className="mt-0.5 size-5" />
                  <span>
                    <span className="max-md:block">{title}</span>
                    {place && (
                      <>
                        <span className="max-md:hidden"> — </span>
                        <span className="max-md:block">{place}</span>
                      </>
                    )}
                  </span>
                </li>
              );
            })}
            <li className="flex justify-center gap-3 text-center max-md:flex-col max-md:items-center max-md:gap-1">
              <PhoneIcon aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
              <span>
                <span className="max-md:block">
                  <Rich runs={contact.slice(0, 1)} />
                </span>
                <Rich runs={contact.slice(1, emailAt)} />
                <span className="max-md:block">
                  <Rich runs={contact.slice(emailAt)} />
                </span>
              </span>
            </li>
          </ul>
          {/* On phones one button per row, full width (owner, 2026-12-12). */}
          <ul className="flex flex-wrap justify-center gap-3 max-md:flex-col">
            {d.buttons.map((key, i) => (
              <li key={key}>
                <a
                  href={site.social[key]}
                  {...external}
                  className={cn(buttonVariants({ variant: "outline" }), "max-md:w-full max-md:whitespace-normal")}
                >
                  {i === 0 && <PlayIcon aria-hidden />}
                  {/* One flex item: the button's gap must not open around the handle. */}
                  <span>{withHandles(c.buttons[i])}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-start justify-center gap-6 rounded-lg bg-surface p-6 text-center ring-1 ring-line">
            <Image
              src={d.book_cover.src}
              alt="" // the title is the heading beside it
              width={d.book_cover.width}
              height={d.book_cover.height}
              sizes="96px"
              className="h-auto w-24 shrink-0 rounded-sm ring-1 ring-line"
            />
            <div className="flex min-w-0 flex-[1_1_220px] flex-col items-center gap-2">
              <p className="rounded-full bg-surface-muted px-3 py-1 text-sm font-semibold">
                {c.book.tag}
              </p>
              <h3 className="text-2xl">{c.book.title}</h3>
              <p className="text-muted">{c.book.publisher}</p>
              <ul className="flex flex-wrap justify-center gap-2">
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
      <div data-reveal className="flex flex-col items-center gap-4 text-center">
        <div className="flex flex-col items-center gap-2">
          <SectionLabel>{c.label}</SectionLabel>
          {/* A block title: the H2 size from 761px, like every section heading (owner, 2026-12-13). */}
          <h3 className="md:text-8xl md:leading-[1.35]">{c.title}</h3>
        </div>
        <a
          href={d.all}
          {...external}
          className="inline-flex min-h-11 items-center gap-2 font-bold text-primary underline-offset-4 hover:underline"
        >
          {c.all}
        </a>
      </div>
      <ul data-reveal-group className="grid grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] gap-6">
        {c.videos.map((video, i) => (
          <li data-reveal key={d.videos[i]} className="flex">
            <VideoCard
              youtube={d.videos[i]}
              title={video.title}
              chip={video.chip}
              sizes="(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 292px"
              className="flex-1"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
