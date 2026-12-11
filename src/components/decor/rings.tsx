import { cn } from "@/lib/utils";

type Props = {
  /**
   * "hero": three rings, the lime arc and the cyan arc ending in a dot, behind the hero logo and
   * behind the admin sign-in card. It fills its positioned, square parent.
   * "band": two rings and a wider lime arc, at the far end of the admission band, half off the
   * edge; place and size it with `className`.
   */
  variant?: "hero" | "band";
  className?: string;
};

/**
 * The rings and the crescent arc of the logo (DESIGN.md §8.2), copied from the approved sample
 * (docs/handoff/design-sample/home-bn-light.html). Inline SVG on a 480 grid, hidden from screen
 * readers, never animated. Only on --bg-dark. Never mirrored in right to left, like the logo:
 * the lime arc stays lower left and the cyan arc upper right.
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
          {/* Lime arc on the inner ring, about 140°, on the left */}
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
