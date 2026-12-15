import { ImageIcon, PlayIcon, TvIcon } from "lucide-react";
import Image from "next/image";

import { buttonVariants } from "@/components/ui/button-variants";
import { home, homeData, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { external, FilterPills, Flag, formatNumber, PlayBadge, RankChip, container, sectionY, SectionHeader } from "./parts";

type Winner = (typeof homeData.winners)[number];

/** The card grid: three columns of at least 330px (DESIGN.md §5). auto-fill, not auto-fit, so a
 * group of two cards keeps the column width instead of stretching. */
const cardGrid = "grid grid-cols-[repeat(auto-fill,minmax(min(330px,100%),1fr))] gap-6";
/** The width a card is shown at: one column on phones, two on tablets, three of 398px. */
const CARD_WIDTH = { phone: "calc(100vw - 32px)", tablet: "calc(50vw - 44px)", desktop: 398 };

/** "৮টি অর্জন", "8 Honors", "٨ إنجازات": the count in the page's digits and the old unit. */
function count(lang: HomeLang, n: number) {
  const unit = home[lang].achievements.count_unit;
  return lang === "bn" ? `${formatNumber(lang, n)}${unit}` : `${formatNumber(lang, n)} ${unit}`;
}

/**
 * An achievement card (DESIGN.md §7): the picture at 16:9 with the rank chip on its top start
 * corner; the flag and the country; the name, the competition, the note; one link at the bottom
 * (to the video, or to the poster) that also covers the picture (owner, 2026-12-12: one link per
 * card). A poster is shown whole on --bg-muted; the card without a picture shows the flag and the
 * logo with its label, as on the old site.
 */
export function AchievementCard({
  lang,
  index,
  idPrefix,
  onSurface,
  nameLevel: Name = "h4",
}: {
  lang: HomeLang;
  index: number;
  idPrefix: string;
  /** On a --bg-surface band the card is --bg-page, and the other way round */
  onSurface: boolean;
  /** The name is an H4 under its group's H3; an H3 where the cards sit right under an H2 */
  nameLevel?: "h3" | "h4";
}) {
  const c = home[lang];
  const w: Winner = homeData.winners[index];
  const t = c.winners[index];
  const nameId = `${idPrefix}-${index}`;
  const href = "youtube" in w && w.youtube ? `https://www.youtube.com/watch?v=${w.youtube}` : (w as { link: string }).link;
  const picture = "picture" in w ? w.picture : undefined;
  const contain = "contain" in w && w.contain;
  // A poster is shown at the box's height: its shown width is the card's width × 9/16 × its ratio.
  const ratio = picture ? picture.width / picture.height : 1;
  const posterWidth = (w: string) => `calc((${w}) * ${(0.5625 * ratio).toFixed(3)})`;
  const sizes = contain
    ? `(max-width: 760px) ${posterWidth(CARD_WIDTH.phone)}, (max-width: 1100px) ${posterWidth(CARD_WIDTH.tablet)}, ${Math.ceil(CARD_WIDTH.desktop * 0.5625 * ratio)}px`
    : `(max-width: 760px) ${CARD_WIDTH.phone}, (max-width: 1100px) ${CARD_WIDTH.tablet}, ${CARD_WIDTH.desktop}px`;

  return (
    <article
      className={cn(
        "relative flex h-full flex-col overflow-hidden rounded-lg ring-1 ring-line",
        onSurface ? "bg-page" : "bg-surface",
      )}
    >
      <div className="relative aspect-video overflow-hidden bg-surface-muted">
        {picture ? (
          <Image
            src={picture.src}
            alt={t.name}
            width={picture.width}
            height={picture.height}
            sizes={sizes}
            className={contain ? "mx-auto h-full w-auto" : "size-full object-cover"}
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-3 p-4 text-center">
            <div className="flex items-center gap-3">
              <Flag code={homeData.achievements.flags[w.country]} className="h-11 w-16.5" />
              <Image
                src="/images/home/logo.jpg"
                alt=""
                width={800}
                height={800}
                sizes="56px"
                className="size-14 rounded-full ring-1 ring-line"
              />
            </div>
            <span className="text-md font-semibold text-heading">{t.crest_label}</span>
          </div>
        )}
        {picture && "youtube" in w && w.youtube && <PlayBadge />}
        <span className="absolute start-3 top-3">
          <RankChip rank={t.rank_text} first={w.rank === 1} onPicture />
        </span>
      </div>
      <div className="flex flex-1 flex-col items-start gap-2 p-6 text-start">
        <p className="flex items-center gap-2 font-semibold text-muted">
          <Flag code={homeData.achievements.flags[w.country]} />
          {c.achievements.countries[w.country]}
        </p>
        <Name id={nameId} className="text-3xl leading-snug font-bold text-balance text-heading">
          {t.name}
        </Name>
        <p className="font-medium">{t.competition}</p>
        <p className="text-muted">{t.note}</p>
        <a
          href={href}
          {...external}
          aria-describedby={nameId}
          // The link also covers the picture: its ::after spans the card's top 16:9.
          className="mt-auto inline-flex min-h-11 items-center gap-2 self-start font-bold text-primary underline-offset-4 after:absolute after:inset-x-0 after:top-0 after:aspect-video hover:underline"
        >
          {"youtube" in w && w.youtube ? (
            <PlayIcon aria-hidden className="size-4.5" />
          ) : (
            <ImageIcon aria-hidden className="size-4.5" />
          )}
          {"youtube" in w && w.youtube ? c.achievements.watch_video : c.achievements.view_poster}
        </a>
      </div>
    </article>
  );
}

/** A group of cards under its title and count (the old site's group-block). `group` is the
 * filter index it answers to (globals.css, .filter). No display utility: the filter hides it. */
function Group({
  lang,
  title,
  flag,
  cards,
  group,
  idPrefix,
  onSurface = false,
}: {
  lang: HomeLang;
  title: string;
  flag?: string;
  cards: number[];
  group: number;
  idPrefix: string;
  onSurface?: boolean;
}) {
  return (
    <div data-group={group} className="space-y-6">
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center">
        <h3 className="flex items-center justify-center gap-3 text-4xl">
          {flag && <Flag code={flag} className="h-6 w-9" />}
          {title}
        </h3>
        <span className="rounded-full bg-surface-muted px-3.5 py-1.5 text-md font-semibold text-body">
          {count(lang, cards.length)}
        </span>
      </div>
      <ul className={cardGrid}>
        {cards.map((i) => (
          <li key={i}>
            <AchievementCard lang={lang} index={i} idPrefix={idPrefix} onSurface={onSurface} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The playlist button on phones (owner, 2026-12-12, second round): one line, its text as large as
 * fits, down to 12px. k is the label's width per 1px of font size (measured in the button);
 * 68px are the page's two 16px sides, the button's 8px sides, the 4px gap, the 14px icon and 2px
 * to spare. Below "wrapUnder" even 12px does not fit one line, so the label wraps there.
 */
const PLAYLIST_PHONE = {
  bn: { k: 25.4, max: "1rem", wrapUnder: "max-[23.3125rem]:whitespace-normal" }, // < 373px
  en: { k: 24.5, max: "1rem", wrapUnder: "max-[22.625rem]:whitespace-normal" }, // < 362px
  ar: { k: 18.3, max: "1.0625rem", wrapUnder: "" },
} as const;

const byCountry = (country: string) =>
  homeData.winners.flatMap((w, i) => (w.country === country ? [i] : []));
const byRank = (rank: number, national: boolean) =>
  homeData.winners.flatMap((w, i) =>
    w.rank === rank && (w.country === "bangladesh") === national ? [i] : [],
  );

/**
 * International achievements (docs/11-HOMEPAGE.md §3 row 9): by rank or by country, as on the old
 * site, with radios and CSS (owner, 2026-12-12). The cards grouped by rank are the page; the same
 * cards grouped by country are a second copy, hidden until "by country" is chosen, so the reading
 * and tab order always match the screen. Its pictures load only when it is shown (lazy).
 */
export function International({ lang }: { lang: HomeLang }) {
  const c = home[lang].achievements;
  const d = homeData.achievements;
  // The ten international countries, in the old order (data.json, checked against winners.json)
  const countries = d.countries as Exclude<keyof typeof d.flags, "bangladesh">[];
  return (
    <section
      id="achievements"
      aria-labelledby="achievements-title"
      className="render-later border-y bg-surface"
    >
      <div className={cn(container, sectionY, "modes flex flex-col gap-10")}>
        <SectionHeader id="achievements-title" label={c.label} title={c.title} text={c.text} />
        <FilterPills
          reveal
          name="intl-mode"
          kind="mode"
          legend={c.title}
          options={c.modes.map((label) => ({ label }))}
        />
        <div data-mode-panel={0} className="filter space-y-10">
          <FilterPills
            reveal
            name="intl-rank"
            legend={c.modes[0]}
            options={c.rank_pills.map((label) => ({ label }))}
          />
          {d.ranks.map((rank, g) => (
            <Group
              key={rank}
              lang={lang}
              title={c.rank_titles[String(rank) as "1" | "3" | "0"]}
              cards={byRank(rank, false)}
              group={g + 1}
              idPrefix="intl-rank"
              onSurface
            />
          ))}
        </div>
        <div data-mode-panel={1} className="filter space-y-10">
          <FilterPills
            reveal
            name="intl-country"
            legend={c.modes[1]}
            options={[
              { label: c.country_all },
              ...countries.map((id) => ({ label: c.countries[id], flag: d.flags[id] })),
            ]}
          />
          {countries.map((id, g) => (
            <Group
              key={id}
              lang={lang}
              title={c.countries_long[id]}
              flag={d.flags[id]}
              cards={byCountry(id)}
              group={g + 1}
              idPrefix="intl-country"
              onSurface
            />
          ))}
        </div>
        <a
          data-reveal
          href={d.playlist}
          {...external}
          // Centered; on phones one line, its text as small as 12px for that (PLAYLIST_PHONE).
          style={{ "--pl-k": PLAYLIST_PHONE[lang].k, "--pl-max": PLAYLIST_PHONE[lang].max } as React.CSSProperties}
          className={cn(
            buttonVariants({ variant: "outline" }),
            "self-center whitespace-normal max-md:gap-1 max-md:px-2 max-md:whitespace-nowrap max-md:[font-size:clamp(0.75rem,calc((100vw_-_68px)/var(--pl-k)),var(--pl-max))] max-md:[&_svg]:size-3.5",
            PLAYLIST_PHONE[lang].wrapUnder,
          )}
        >
          <PlayIcon aria-hidden />
          {c.playlist}
        </a>
      </div>
    </section>
  );
}

/** National achievements (docs/11-HOMEPAGE.md §3 row 10): 8 cards in 3 rank groups, a rank
 * filter, and the highlight banner. */
export function National({ lang }: { lang: HomeLang }) {
  const c = home[lang].national;
  return (
    <section id="national" aria-labelledby="national-title" className="render-later">
      <div className={cn(container, sectionY, "filter flex flex-col gap-10")}>
        <SectionHeader
          id="national-title"
          label={c.label}
          title={c.title}
          text={c.text}
          flag={homeData.achievements.flags.bangladesh}
        />
        <FilterPills reveal name="national-rank" legend={c.title} options={c.pills.map((label) => ({ label }))} />
        {homeData.achievements.national_ranks.map((rank, g) => (
          <Group
            key={rank}
            lang={lang}
            title={c.rank_titles[String(rank) as "1" | "2" | "3"]}
            cards={byRank(rank, true)}
            group={g + 1}
            idPrefix="national"
          />
        ))}
        <div data-reveal className="flex items-center gap-4 rounded-lg bg-surface p-6 text-center ring-1 ring-line max-md:flex-col md:justify-center">
          <TvIcon aria-hidden className="size-6 shrink-0 text-primary" />
          <div className="flex flex-col gap-1">
            <p className="text-2xl font-bold text-heading">{c.highlight.title}</p>
            <p className="text-muted">{c.highlight.line}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
