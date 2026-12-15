import { CircleDashedIcon, type LucideIcon } from "lucide-react";

import { container, sectionY } from "@/components/home/parts";
import { siteText, type HomeLang, type SampleSection } from "@/lib/content";
import { isSample, showSection } from "@/lib/sample-gate";
import { cn } from "@/lib/utils";

/** The id of a new section on its page (department_details → department-details). */
export const sectionId = (id: string) => id.replaceAll("_", "-");

/**
 * A new section (docs/plans/site-pages.md §5): the H2 and one intro line, centered (DESIGN.md §5),
 * without a section label (DESIGN.md §4 keeps labels for the old site's own text). While the
 * section is a sample it carries the mark: the chip "নমুনা" with an icon, the line that says real
 * content will fill it, a dashed outline around its content and a data-sample attribute; on
 * Production's build it is not rendered at all (src/lib/sample-gate.ts). `surface`: the band is
 * --bg-surface with a line above and below, as the other surface bands.
 */
export function NewSection({
  lang,
  id,
  title,
  intro,
  surface = false,
  children,
}: {
  lang: HomeLang;
  id: SampleSection;
  title: string;
  intro: string;
  surface?: boolean;
  children: React.ReactNode;
}) {
  if (!showSection(id)) return null;
  const sample = isSample(id);
  const s = siteText[lang].sample;
  const slug = sectionId(id);
  return (
    <section
      id={slug}
      aria-labelledby={`${slug}-title`}
      data-sample={sample ? id : undefined}
      className={cn("render-later", surface && "border-y bg-surface")}
    >
      <div className={cn(container, sectionY, "flex flex-col gap-10")}>
        <SectionIntro id={`${slug}-title`} title={title} intro={intro}>
          {sample && (
            <p className="inline-flex items-center gap-1.5 rounded-full bg-warning-bg px-3 py-1 text-sm font-semibold text-warning">
              <CircleDashedIcon aria-hidden className="size-4" />
              {s.chip}
            </p>
          )}
        </SectionIntro>
        {sample ? (
          <div data-reveal className="flex flex-col gap-6 rounded-lg border-2 border-dashed border-line p-4 md:p-6">
            <p className="text-center text-muted">{s.note}</p>
            {children}
          </div>
        ) : (
          <div data-reveal>{children}</div>
        )}
      </div>
    </section>
  );
}

/** The heading of a new section: an optional chip above it, the H2, the intro line. */
export function SectionIntro({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro?: string;
  children?: React.ReactNode;
}) {
  return (
    <div data-reveal className="mx-auto flex max-w-header flex-col items-center gap-2 text-center text-balance">
      {children}
      <h2 id={id}>{title}</h2>
      {intro && <p className="text-xl text-muted">{intro}</p>}
    </div>
  );
}

/** Label and value rows (a timeline, a calendar, office hours): a centered list, a line between rows. */
export function Rows({ rows, className }: { rows: { label: string; value: string }[]; className?: string }) {
  return (
    <dl className={cn("mx-auto flex w-full max-w-reading flex-col divide-y", className)}>
      {rows.map((row, i) => (
        <div key={i} className="flex flex-col items-center gap-1 py-4 text-center first:pt-0 last:pb-0 md:flex-row md:gap-6 md:text-start">
          <dt className="font-semibold text-heading md:w-56 md:shrink-0">{row.label}</dt>
          <dd className="text-muted">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Cards in a grid (teachers, facilities, albums, residence, notices): a plain tile with a line
 * icon instead of a picture (DESIGN.md allows only the madrasa's own photographs), the title as
 * H3 and up to three lines. The content is centered, as the other cards without a picture.
 */
export function Cards({
  items,
  icon: CardIcon,
  columns = 4,
  onSurface = false,
}: {
  items: { label?: string; title: string; lines: string[] }[];
  icon: LucideIcon;
  columns?: 3 | 4;
  /** On a --bg-surface band the card is --bg-page, and the other way round (DESIGN.md §7) */
  onSurface?: boolean;
}) {
  return (
    <ul
      className={cn(
        "grid gap-4 md:grid-cols-2",
        columns === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3",
      )}
    >
      {items.map((item, i) => (
        <li
          key={i}
          className={cn("flex flex-col items-center gap-2 rounded-lg p-6 text-center ring-1 ring-line", onSurface ? "bg-page" : "bg-surface")}
        >
          <span aria-hidden className="mb-1 flex size-14 items-center justify-center rounded-full bg-surface-muted text-primary">
            <CardIcon className="size-6" />
          </span>
          {item.label && <p className="text-md font-semibold text-primary">{item.label}</p>}
          <h3 className="text-2xl">{item.title}</h3>
          {item.lines.map((line, j) => (
            <p key={j} className="text-muted">
              {line}
            </p>
          ))}
        </li>
      ))}
    </ul>
  );
}

/** A two-column table (the daily routine), with its column headings; for a --bg-page band. */
export function TwoColumnTable({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: [string, string];
  rows: { label: string; value: string }[];
}) {
  return (
    <div className="mx-auto w-full max-w-reading overflow-x-auto rounded-lg bg-surface ring-1 ring-line">
      <table className="w-full text-start">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-surface-muted">
          <tr>
            {columns.map((c) => (
              <th key={c} scope="col" className="px-5 py-3 text-start font-semibold text-heading">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((row, i) => (
            <tr key={i}>
              <th scope="row" className="px-5 py-3 text-start font-semibold text-heading">
                {row.label}
              </th>
              <td className="px-5 py-3 text-muted">{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
