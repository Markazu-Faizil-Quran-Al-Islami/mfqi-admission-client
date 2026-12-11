import { LimeBar } from "@/components/decor/lime-bar";
import { cn } from "@/lib/utils";

type Props = {
  /** The old site's own label text (DESIGN.md §4): never invented, never uppercase */
  children: React.ReactNode;
  /** "dark" on --bg-dark: the label turns lime (the admission band) */
  tone?: "page" | "dark";
  className?: string;
};

/**
 * The small line above an H2 (DESIGN.md §4, §7 section header): the lime bar, then the label in
 * 17px/600 --color-primary (lime on the dark band).
 */
export function SectionLabel({ children, tone = "page", className }: Props) {
  return (
    <p
      data-slot="section-label"
      className={cn(
        "flex items-center gap-3 text-lg font-semibold",
        tone === "dark" ? "text-lime" : "text-primary",
        className,
      )}
    >
      <LimeBar />
      <span>{children}</span>
    </p>
  );
}
