import { cn } from "@/lib/utils";

/**
 * The lime bar (DESIGN.md §8.3): 28×4px, fully rounded, before every section label and before
 * a form section's title. Lime on every background. Decoration only.
 */
export function LimeBar({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      data-slot="lime-bar"
      className={cn("h-1 w-7 shrink-0 rounded-full bg-lime", className)}
    />
  );
}
