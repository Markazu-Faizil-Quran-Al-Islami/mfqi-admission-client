import {
  AwardIcon,
  Building2Icon,
  GraduationCapIcon,
  LandmarkIcon,
  MicIcon,
  ShieldIcon,
  StarIcon,
  TargetIcon,
  TrophyIcon,
  UsersIcon,
  type LucideProps,
} from "lucide-react";
import { Fragment } from "react";

import { SectionLabel } from "@/components/ui/section-label";
import { site, type HomeIcon, type HomeLang, type HomeRun } from "@/lib/content";
import { cn } from "@/lib/utils";

/** The public content column (DESIGN.md §5): 1240px, 32px sides (16px on phones). */
export const container = "mx-auto w-full max-w-content px-4 md:px-8";

/** Section padding (DESIGN.md §5): 96px top and bottom, 64px on phones. Anchors clear the
 * sticky header. */
export const sectionY = "py-16 md:py-24";

/** A Bangladeshi mobile number as stored (01XXXXXXXXX) → a tel: link. */
export const tel = (mobile: string) => `tel:+88${mobile}`;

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

/** A sentence that held HTML on the old site, as text runs (docs/11-HOMEPAGE.md §1). */
export function Rich({ runs }: { runs: HomeRun[] }) {
  return runs.map((run, i) => {
    if (run.style === "strong") return <strong key={i}>{run.text}</strong>;
    if (run.style === "em") return <em key={i}>{run.text}</em>;
    if (run.link === "founder_phone")
      return (
        <a key={i} href={tel(site.founder.phone)} dir="ltr">
          {run.text}
        </a>
      );
    if (run.link === "founder_email")
      return (
        <a key={i} href={`mailto:${site.founder.email}`} dir="ltr" translate="no">
          {run.text}
        </a>
      );
    return <Fragment key={i}>{run.text}</Fragment>;
  });
}

/** The section header of DESIGN.md §7: the label, the H2, then the lead paragraph. */
export function SectionHeader({
  id,
  label,
  title,
  text,
  className,
}: {
  /** The H2's id, for the section's aria-labelledby */
  id: string;
  label: string;
  title: string;
  text?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex max-w-header flex-col gap-2", className)}>
      <SectionLabel>{label}</SectionLabel>
      <h2 id={id}>{title}</h2>
      {text && <p className="max-w-[60ch] text-xl text-muted">{text}</p>}
    </div>
  );
}

/** The rank chip of DESIGN.md §7: lime for first place, outlined for any other. */
export function RankChip({ rank, first }: { rank: string; first: boolean }) {
  return (
    <span
      className={cn(
        "rounded-full px-3.5 py-1.75 text-md leading-none font-bold",
        first ? "bg-lime text-on-lime" : "text-body shadow-[inset_0_0_0_1.5px_var(--border)]",
      )}
    >
      {rank}
    </span>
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
