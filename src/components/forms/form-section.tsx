import { LimeBar } from "@/components/decor/lime-bar";
import { amiri } from "@/fonts/amiri";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  /** content/form.json → sections[].title_ar, shown at the other end in --color-primary (Amiri) */
  titleAr?: string;
  /** Heading level inside the page (default h2) */
  as?: "h2" | "h3";
  className?: string;
  children: React.ReactNode;
};

/**
 * One card per form section (DESIGN.md §7): --radius-card with the 1px outline; its title bar is
 * --bg-muted with the lime bar (§8) before the Bengali title and the Arabic title at the other end
 * in --color-primary, set in Amiri.
 */
export function FormSection({
  title,
  titleAr,
  as: Heading = "h2",
  className,
  children,
}: Props) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-lg bg-surface ring-1 ring-line",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-4 border-b border-line bg-surface-muted px-4 py-3 md:px-6">
        <div className="flex items-center gap-3">
          <LimeBar />
          <Heading className="text-2xl font-bold text-heading">{title}</Heading>
        </div>
        {titleAr && (
          <span
            aria-hidden
            lang="ar"
            dir="rtl"
            className={cn(
              amiri.variable,
              "shrink-0 font-arabic-heading text-xl font-bold text-primary",
            )}
          >
            {titleAr}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-6 p-4 md:p-6">{children}</div>
    </section>
  );
}
