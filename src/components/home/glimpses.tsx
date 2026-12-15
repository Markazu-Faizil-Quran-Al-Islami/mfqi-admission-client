import { ArrowRightIcon, MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";
import Image from "next/image";

import { Band } from "@/components/decor/band";
import { admissionSteps } from "@/components/site/admission-steps";
import { buttonVariants } from "@/components/ui/button-variants";
import { SectionLabel } from "@/components/ui/section-label";
import { home, homeData, site, siteText, type HomeLang } from "@/lib/content";
import { pagePath, type PageKey } from "@/lib/site-pages";
import { cn } from "@/lib/utils";

import { AchievementCard } from "./achievements";
import { container, formatNumber, Rich, SectionHeader, sectionY, tel } from "./parts";
import { departmentIcons } from "./press";
import { VideoCard } from "./video-card";

/**
 * The home page's glimpses (docs/plans/site-pages.md §3; owner, 2026-12-15): one short look at
 * each page, with the section's own label and title, a short excerpt built from the existing
 * components and content, and one outline button to the page; the button's words are the only
 * new ones. Each glimpse also carries the ids of the old one-page sections that moved to its page
 * (§7), so an old link such as /#founder still lands on the right glimpse, one tap from the page.
 */

/** Empty anchors for the old ids of the sections that moved to the glimpse's page. */
function OldIds({ ids }: { ids: string[] }) {
  return ids.map((id) => <span key={id} id={id} aria-hidden className="block" />);
}

/** The glimpse's one button, to its page in this language: outline, 48px, an arrow after it. */
function More({ lang, page, onDark = false }: { lang: HomeLang; page: Exclude<PageKey, "home">; onDark?: boolean }) {
  return (
    <a
      href={pagePath(lang, page)}
      className={cn(buttonVariants({ variant: onDark ? "outline-light" : "outline", size: "lg" }), "self-center")}
    >
      {siteText[lang].pages[page].more}
      <ArrowRightIcon aria-hidden className="rtl:-scale-x-100" />
    </a>
  );
}

/** About: the label and title, the banner beside the first paragraph. */
export function AboutGlimpse({ lang }: { lang: HomeLang }) {
  const c = home[lang].about;
  const banner = homeData.about.banner;
  return (
    <section id="about" aria-labelledby="about-title" className={cn(container, sectionY, "flex flex-col gap-10")}>
      <OldIds ids={["founder"]} />
      <SectionHeader id="about-title" label={c.label} title={c.title} />
      <div data-reveal className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <Image
          src={banner.src}
          alt={banner.alt_bn}
          lang={lang === "bn" ? undefined : "bn"}
          width={banner.width}
          height={banner.height}
          sizes="(max-width: 760px) calc(100vw - 32px), (max-width: 1100px) calc(100vw - 64px), 588px"
          className="h-auto w-full rounded-lg"
        />
        <div className="flex flex-col gap-6 text-center">
          <p>
            <Rich runs={c.lead} />
          </p>
          <More lang={lang} page="about" />
        </div>
      </div>
    </section>
  );
}

/** Departments: the four departments as compact cards, the icon and the title. */
export function DepartmentsGlimpse({ lang }: { lang: HomeLang }) {
  const c = home[lang].departments;
  return (
    <section id="departments" aria-labelledby="departments-title" className="render-later border-y bg-surface">
      <OldIds ids={["board-results"]} />
      <div className={cn(container, sectionY, "flex flex-col gap-10")}>
        <SectionHeader id="departments-title" label={c.label} title={c.title} />
        <ul data-reveal-group className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {c.items.map((item, i) => (
            <li
              data-reveal
              key={item.number}
              className="relative flex items-center gap-4 overflow-hidden rounded-lg bg-page p-5 ring-1 ring-line before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-lime before:content-['']"
            >
              <span className="flex size-14 shrink-0 items-center justify-center rounded-md bg-band text-lime">
                <svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-7"
                >
                  {departmentIcons[i]}
                </svg>
              </span>
              <h3 className="text-2xl">{item.title}</h3>
            </li>
          ))}
        </ul>
        <More lang={lang} page="departments" />
      </div>
    </section>
  );
}

/** The first three international first-place cards (Malaysia 2026, Kuwait 2024, Turkey 2024). */
const GLIMPSE_WINNERS = [0, 1, 2];

/** Achievements: three winners, with their video picture. */
export function AchievementsGlimpse({ lang }: { lang: HomeLang }) {
  const c = home[lang].achievements;
  return (
    <section id="achievements" aria-labelledby="achievements-title" className={cn(container, sectionY, "render-later flex flex-col gap-10")}>
      <OldIds ids={["national"]} />
      <SectionHeader id="achievements-title" label={c.label} title={c.title} />
      <ul data-reveal-group className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {GLIMPSE_WINNERS.map((i) => (
          <li data-reveal key={i} className="md:max-lg:last:col-span-2 md:max-lg:last:mx-auto md:max-lg:last:w-[calc(50%-12px)]">
            <AchievementCard lang={lang} index={i} idPrefix="glimpse-winner" onSurface={false} nameLevel="h3" />
          </li>
        ))}
      </ul>
      <More lang={lang} page="achievements" />
    </section>
  );
}

/** Media: the first three videos of the "all" tab. */
export function MediaGlimpse({ lang }: { lang: HomeLang }) {
  const c = home[lang].media;
  const d = homeData.media;
  return (
    <section id="media" aria-labelledby="media-title" className="render-later border-y bg-surface">
      <OldIds ids={["press"]} />
      <div className={cn(container, sectionY, "flex flex-col gap-10")}>
        <SectionHeader id="media-title" label={c.label} title={c.title} />
        <ul data-reveal-group className="grid gap-6 md:grid-cols-3">
          {c.videos.slice(0, 3).map((video, i) => {
            const v = d.videos[i] as (typeof d.videos)[number] & { flag?: string };
            return (
              <li data-reveal key={v.youtube}>
                <VideoCard
                  youtube={v.youtube}
                  title={video.title}
                  chip={video.views}
                  chipLang={lang === "bn" ? undefined : "bn"}
                  chipFlag={v.flag}
                  heading="h3"
                  sizes="(max-width: 760px) calc(100vw - 32px), (max-width: 1304px) calc(33vw - 37px), 400px"
                  className="bg-page"
                />
              </li>
            );
          })}
        </ul>
        <More lang={lang} page="media" />
      </div>
    </section>
  );
}

/**
 * Gallery: the first six pictures, two to a row on phones, three from 761px, at 4:3. Each picture
 * also leads to the gallery for a pointer; for the keyboard and screen readers the button is the
 * one link, so the six pictures add no tab stops.
 */
export function GalleryGlimpse({ lang }: { lang: HomeLang }) {
  const c = home[lang].gallery;
  const href = pagePath(lang, "gallery");
  return (
    <section id="gallery" aria-labelledby="gallery-title" className={cn(container, sectionY, "render-later flex flex-col gap-10")}>
      <SectionHeader id="gallery-title" label={c.label} title={c.title} />
      <ul data-reveal-group className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        {homeData.gallery.slice(0, 6).map((photo, i) => (
          <li data-reveal key={photo.src}>
            <a href={href} tabIndex={-1} aria-hidden className="block overflow-hidden rounded-lg ring-1 ring-line transition-shadow hover:ring-2 hover:ring-primary">
              <Image
                src={photo.src}
                alt={lang === "bn" ? photo.alt_bn : c.items[i].title}
                width={photo.width}
                height={photo.height}
                sizes="(max-width: 760px) calc(50vw - 22px), (max-width: 1304px) calc(33vw - 32px), 412px"
                className={cn("aspect-[4/3] w-full object-cover", "top" in photo && photo.top && "object-[center_20%]")}
              />
            </a>
          </li>
        ))}
      </ul>
      <More lang={lang} page="gallery" />
    </section>
  );
}

/**
 * Admission, on the dark band (DESIGN.md §8 keeps it for the admission band): the label, title and
 * text, the titles of the five steps, "ভর্তি আবেদন" (the section's one primary button) and the
 * outline-light button to the admission page.
 */
export function AdmissionGlimpse({ lang }: { lang: HomeLang }) {
  const c = home[lang];
  const a = c.admission;
  const steps = admissionSteps(lang);
  return (
    <section id="admission" aria-labelledby="admission-title" className="render-later">
      <OldIds ids={["support-faq"]} />
      <Band>
        <div className={cn(container, sectionY, "flex flex-col items-center gap-10 text-center")}>
          <div data-reveal className="flex flex-col items-center gap-4">
            <SectionLabel tone="dark">{a.label}</SectionLabel>
            <h2 id="admission-title" className="text-balance text-inverse">
              {a.title}
            </h2>
            <p className="text-xl text-inverse-muted">{a.text}</p>
          </div>
          <ol data-reveal className="grid w-full gap-3 md:grid-cols-5" aria-label={steps.title}>
            {steps.items.map((step, i) => (
              <li
                key={step.title}
                className="flex items-center gap-3 rounded-md border-s-4 border-lime bg-hover-on-dark px-4 py-3 text-start md:flex-col md:items-center md:text-center"
              >
                <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-lime font-bold text-on-lime">
                  {formatNumber(lang, i + 1)}
                </span>
                <span className="font-semibold text-inverse">{step.title}</span>
              </li>
            ))}
          </ol>
          <div data-reveal className="flex flex-wrap items-center justify-center gap-3">
            <a href="/apply" hrefLang="bn" className={buttonVariants({ variant: "primary-on-dark", size: "lg" })}>
              {c.ui.apply}
            </a>
            <More lang={lang} page="admission" onDark />
          </div>
        </div>
      </Band>
    </section>
  );
}

/** Contact: the address, the phones and the email, as the contact section shows them. */
export function ContactGlimpse({ lang }: { lang: HomeLang }) {
  const c = home[lang].contact;
  const d = homeData.contact;
  const item = "flex flex-col items-center gap-2 text-center";
  const icon = "size-6 shrink-0 text-primary";
  return (
    <section id="contact" aria-labelledby="contact-title" className="render-later border-y bg-surface">
      <div className={cn(container, sectionY, "flex flex-col gap-10")}>
        <SectionHeader id="contact-title" label={c.label} title={c.title} />
        <ul data-reveal className="grid gap-8 md:grid-cols-3">
          <li className={item}>
            <MapPinIcon aria-hidden className={icon} />
            <h3 className="text-2xl">{c.labels[0]}</h3>
            <p className="text-muted">{c.address}</p>
          </li>
          <li className={item}>
            <PhoneIcon aria-hidden className={icon} />
            <h3 className="text-2xl">{c.labels[1]}</h3>
            <ul className="flex flex-wrap justify-center gap-x-5">
              {d.phones.map((phone, i) => (
                <li key={phone}>
                  <a href={tel(phone)} className="inline-flex min-h-11 items-center font-bold text-primary">
                    <span dir="ltr">{c.phones[i]}</span>
                  </a>
                </li>
              ))}
            </ul>
          </li>
          <li className={item}>
            <MailIcon aria-hidden className={icon} />
            <h3 className="text-2xl">{c.labels[2]}</h3>
            <a
              href={`mailto:${site.institution.email}`}
              dir="ltr"
              translate="no"
              className="inline-flex min-h-11 items-center font-bold text-primary"
            >
              {site.institution.email}
            </a>
          </li>
        </ul>
        <More lang={lang} page="contact" />
      </div>
    </section>
  );
}
