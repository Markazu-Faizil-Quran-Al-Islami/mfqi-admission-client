import { cn } from "@/lib/utils";

type Props = {
  /**
   * "hero": three rings, the lime arc and the cyan arc ending in a dot, behind the hero logo and
   * behind the admin sign-in card. It fills its positioned, square parent.
   * "band": two rings and a wider lime arc for the admission band. It places itself (the band
   * must be `relative` and `overflow-hidden`): 560px, 140px past the far end, vertically
   * centered; on phones 180px in the bottom far corner, 60px past both edges, below the content
   * (the band keeps at least 144px of bottom padding there, DESIGN.md §8.2).
   */
  variant?: "hero" | "band";
  className?: string;
};

/**
 * The rings and the crescent arc of the logo (DESIGN.md §8.2), copied from the approved sample
 * (docs/handoff/design-sample/home-bn-light.html). Inline SVG on a 480 grid, hidden from screen
 * readers, never animated. Only on --bg-dark.
 * - "hero" is never mirrored in right to left, like the logo: the lime arc stays lower left and
 *   the cyan arc upper right.
 * - "band" is mirrored in right to left (owner, 2026-12-12): it sits at the far end, so on /ar it
 *   is at the left edge and its lime arc turns to face the text and shows whole, a mirror image of
 *   the Bengali page.
 */
export function Rings({ variant = "hero", className }: Props) {
  return (
    <svg
      aria-hidden
      data-slot="rings"
      data-variant={variant}
      viewBox="0 0 480 480"
      fill="none"
      className={cn(
        "pointer-events-none text-inverse",
        variant === "hero" && "absolute inset-0 size-full",
        variant === "band" &&
          "absolute -end-15 -bottom-15 size-45 rtl:-scale-x-100 md:top-1/2 md:bottom-auto md:-end-35 md:size-140 md:-translate-y-1/2",
        className,
      )}
    >
      {variant === "hero" ? (
        <>
          <circle
            cx="240"
            cy="240"
            r="178"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="1"
          />
          <circle
            cx="240"
            cy="240"
            r="208"
            stroke="currentColor"
            strokeOpacity="0.14"
            strokeWidth="1"
          />
          <circle
            cx="240"
            cy="240"
            r="238"
            stroke="currentColor"
            strokeOpacity="0.08"
            strokeWidth="1"
          />
          {/* Lime arc on the middle ring, about 120°, lower left */}
          <path
            d="M221.9 447.2 A208 208 0 0 1 69.6 120.7"
            className="stroke-lime"
            strokeWidth="9"
            strokeLinecap="round"
          />
          {/* Cyan arc on the outer ring, about 90°, upper right, ending in a 12px dot */}
          <path
            d="M321.4 16.4 A238 238 0 0 1 463.6 321.4"
            className="stroke-cyan"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="463.6" cy="321.4" r="6" className="fill-cyan" />
        </>
      ) : (
        <>
          <circle
            cx="240"
            cy="240"
            r="238"
            stroke="currentColor"
            strokeOpacity="0.1"
            strokeWidth="1"
          />
          <circle
            cx="240"
            cy="240"
            r="190"
            stroke="currentColor"
            strokeOpacity="0.14"
            strokeWidth="1"
          />
          {/* Lime arc on the inner ring, about 140°, on the left (on the right in right to left) */}
          <path
            d="M175.0 418.5 A190 190 0 0 1 175.0 61.5"
            className="stroke-lime"
            strokeWidth="9"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}
