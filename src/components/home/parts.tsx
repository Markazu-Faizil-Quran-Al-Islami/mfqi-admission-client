import {
  AwardIcon,
  Building2Icon,
  GraduationCapIcon,
  LandmarkIcon,
  MicIcon,
  PlayIcon,
  ShieldIcon,
  StarIcon,
  TargetIcon,
  TrophyIcon,
  UsersIcon,
  type LucideProps,
} from "lucide-react";
import Image from "next/image";
import { Fragment } from "react";

import { SectionLabel } from "@/components/ui/section-label";
import { site, type HomeIcon, type HomeLang, type HomeRun } from "@/lib/content";
import { cn } from "@/lib/utils";

/** The public content column (DESIGN.md §5): 1304px, 32px sides (16px on phones), shared by the
 * header row and every section. */
export const container = "mx-auto w-full max-w-content px-4 md:px-8";

/** Section padding (DESIGN.md §5): 96px top and bottom, 64px on phones. Anchors clear the
 * sticky header. */
export const sectionY = "py-16 md:py-24";

/** A Bangladeshi mobile number as stored (01XXXXXXXXX) → a tel: link. */
export const tel = (mobile: string) => `tel:+88${mobile}`;

/** Digits follow the page's language, as on the old site (docs/11-HOMEPAGE.md §2): Bengali on /,
 * Latin on /en, Arabic-Indic on /ar. */
const NUMBERING: Record<HomeLang, string> = { bn: "bn-BD", en: "en", ar: "ar-u-nu-arab" };
export const formatNumber = (lang: HomeLang, n: number) =>
  new Intl.NumberFormat(NUMBERING[lang], { useGrouping: false }).format(n);

/** External links open in a new tab, as on the old site (docs/11-HOMEPAGE.md §4). */
export const external = { target: "_blank", rel: "noopener noreferrer" } as const;

/** The faces of the Arabic page (DESIGN.md §4): the name in Aref Ruqaa, large numerals in
 * Amiri. On the Bengali and English pages these are empty. */
export const arabicFace = (lang: HomeLang) => ({
  name: lang === "ar" ? "font-arabic-name" : "",
  numeral: lang === "ar" ? "font-arabic-heading" : "",
});

const ICONS: Record<HomeIcon, React.ComponentType<LucideProps>> = {
  shield: ShieldIcon,
  "graduation-cap": GraduationCapIcon,
  users: UsersIcon,
  award: AwardIcon,
  target: TargetIcon,
  star: StarIcon,
  building: Building2Icon,
  mic: MicIcon,
  landmark: LandmarkIcon,
  trophy: TrophyIcon,
};

/** A line icon where the old site had a symbol (docs/11-HOMEPAGE.md §4): never in a tile. */
export function Icon({ name, className }: { name: HomeIcon; className?: string }) {
  const Component = ICONS[name];
  return <Component aria-hidden className={cn("size-6 shrink-0 text-primary", className)} />;
}

/** The text with each @handle isolated, so it reads "@name" inside Arabic too (not "name@"). */
export function withHandles(text: string) {
  return text.split(/(@[\w.]+)/).map((part, i) => (i % 2 ? <bdi key={i}>{part}</bdi> : part));
}

/** An inline link's tap area made 44px tall by an invisible ::before, with no visible change (as
 * the footer's contact links). */
const TAP_44 = "relative before:absolute before:inset-x-0 before:-inset-y-[7px] before:content-['']";

/** A sentence that held HTML on the old site, as text runs (docs/11-HOMEPAGE.md §1). */
export function Rich({ runs }: { runs: HomeRun[] }) {
  return runs.map((run, i) => {
    if (run.style === "strong") return <strong key={i}>{run.text}</strong>;
    if (run.style === "em") return <em key={i}>{run.text}</em>;
    if (run.link === "founder_phone")
      return (
        <a key={i} href={tel(site.founder.phone)} dir="ltr" className={TAP_44}>
          {run.text}
        </a>
      );
    if (run.link === "founder_email")
      return (
        <a key={i} href={`mailto:${site.founder.email}`} dir="ltr" translate="no" className={TAP_44}>
          {run.text}
        </a>
      );
    return <Fragment key={i}>{run.text}</Fragment>;
  });
}

/**
 * The section header of DESIGN.md §7: the label, the H2, then the lead paragraph. Centered at
 * every width, the lead on one line where it fits the content width, otherwise two balanced
 * lines (owner, 2026-12-12). `inColumn`: a header inside one column of a two-column section,
 * centered inside its own column (owner, 2026-12-12, second round).
 */
export function SectionHeader({
  id,
  label,
  title,
  text,
  flag,
  inColumn = false,
  reveal = true,
  className,
}: {
  /** The H2's id, for the section's aria-labelledby */
  id: string;
  label: string;
  title: string;
  text?: string;
  /** A flag before the title, as the old site had on "National Achievements" */
  flag?: string;
  inColumn?: boolean;
  /** The scroll entrance (reveal.tsx); off where the header sits inside a block that has it */
  reveal?: boolean;
  className?: string;
}) {
  return (
    <div
      data-reveal={reveal || undefined}
      className={cn(
        "flex flex-col items-center gap-2 text-center text-balance",
        inColumn && "mx-auto max-w-header",
        className,
      )}
    >
      <SectionLabel>{withHandles(label)}</SectionLabel>
      <h2 id={id}>
        {flag && <Flag code={flag} className="me-3 inline-block h-7 w-10.5 align-[-0.1em]" />}
        {title}
      </h2>
      {text && <p className="text-xl text-balance text-muted">{text}</p>}
    </div>
  );
}

/**
 * The play button on every picture that opens a YouTube video (DESIGN.md §7; owner,
 * 2026-12-12): round, --color-video with a white triangle, as on the old site. The picture's
 * box must be `relative`.
 */
export function PlayBadge() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute start-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-video text-inverse rtl:translate-x-1/2"
    >
      <PlayIcon className="size-6 fill-current" />
    </span>
  );
}

/** The rank chip of DESIGN.md §7: lime for first place, outlined for any other; on a picture
 * the outlined chip is filled with --bg-surface, so it stays readable on any photo. */
export function RankChip({ rank, first, onPicture = false }: { rank: string; first: boolean; onPicture?: boolean }) {
  return (
    <span
      className={cn(
        "rounded-full px-3.5 py-1.75 text-md leading-none font-bold",
        first ? "bg-lime text-on-lime" : "text-body shadow-[inset_0_0_0_1.5px_var(--border)]",
        !first && onPicture && "bg-surface",
      )}
    >
      {rank}
    </span>
  );
}

/** A country's flag (public/images/home/flags), decorative: its name is always beside it.
 * SVG, so it is sent as it is (no optimizer). */
export function Flag({ code, className }: { code: string; className?: string }) {
  return (
    <Image
      src={`/images/home/flags/${code}.svg`}
      alt=""
      width={30}
      height={20}
      unoptimized
      className={cn("h-5 w-7.5 shrink-0 rounded-[3px] object-cover ring-1 ring-line", className)}
    />
  );
}

/** The look of a tab or filter pill (DESIGN.md §7): a radio inside its label. */
export const pillLabel = cn(
  "inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full px-5 font-semibold text-body transition-colors md:min-h-11.5",
  "shadow-[inset_0_0_0_1.5px_var(--border)] hover:bg-surface-muted",
  "has-checked:bg-selected has-checked:text-on-selected has-checked:shadow-none",
  "has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-solid",
  // Forced colours drop the fill and the inset line: a border, and an outline on the chosen one
  "forced-colors:border forced-colors:has-checked:outline-3 forced-colors:has-checked:outline-solid",
);

/**
 * A filter as a radio group without JavaScript (DESIGN.md §7, owner 2026-12-12): one native radio
 * per pill, the first checked. Inside an element with `.filter`, the checked radio's index (1 and
 * up; 0 is "all") hides every `[data-group]` whose list does not hold that index (globals.css).
 * With `kind="mode"` the radios switch `[data-mode-panel]` inside `.modes` instead.
 * The fieldset is named by its legend (the section's own words, for screen readers).
 * `twoRowsOnPhones`: smaller pills (13px) in two centered rows on phones (the video filters; owner,
 * 2026-12-12), every pill still 44px tall; below 360px a long label may take two lines.
 */
export function FilterPills({
  name,
  legend,
  options,
  kind = "filter",
  twoRowsOnPhones = false,
  reveal = false,
  className,
}: {
  name: string;
  legend: string;
  options: { label: string; flag?: string }[];
  kind?: "filter" | "mode";
  twoRowsOnPhones?: boolean;
  /** The scroll entrance (reveal.tsx), as the old site's toolbars and filters had */
  reveal?: boolean;
  className?: string;
}) {
  return (
    <fieldset
      data-reveal={reveal || undefined}
      className={cn(
        "filter-controls flex flex-wrap justify-center gap-2.5",
        twoRowsOnPhones && "max-md:grid max-md:grid-cols-[repeat(2,auto)] max-md:justify-center max-md:gap-2",
        className,
      )}
    >
      <legend className="sr-only">{legend}</legend>
      {options.map((option, i) => (
        <label
          key={option.label}
          className={cn(pillLabel, twoRowsOnPhones &&
              "max-md:min-h-11 max-md:justify-center max-md:px-3 max-md:text-xs max-md:leading-tight max-md:whitespace-nowrap max-[22.5rem]:text-center max-[22.5rem]:whitespace-normal")}
        >
          <input
            type="radio"
            name={name}
            value={i}
            defaultChecked={i === 0}
            {...(kind === "mode" ? { "data-mode": i } : { "data-filter": i })}
            className="sr-only"
          />
          {option.flag && <Flag code={option.flag} className="h-4 w-6" />}
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}

/** Facebook and YouTube: Lucide has no brand icons, so these are the sample's own line drawings
 * (docs/handoff/design-sample/home-bn-light.html), in Lucide's 24px grid. */
export function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-4.5 shrink-0", className)}
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

export function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-5 shrink-0", className)}
    >
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </svg>
  );
}
