import { useId } from "react"

import { cn } from "@/lib/utils"

/**
 * The eight-point star (DESIGN.md §8.3): two overlapped squares, repeated as an inline SVG
 * <pattern>, stroked in --color-accent-soft at 8% opacity. Only on the dark band, never behind
 * text on a light surface, never animated. Fills its positioned parent; hidden from screen readers.
 */
export function StarPattern({ className }: { className?: string }) {
  const id = `star-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  return (
    <svg
      aria-hidden
      data-slot="star-pattern"
      className={cn("pointer-events-none absolute inset-0 -z-10 size-full text-accent-soft", className)}
    >
      <defs>
        <pattern id={id} width="48" height="48" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1">
            <rect x="14" y="14" width="20" height="20" />
            <rect x="14" y="14" width="20" height="20" transform="rotate(45 24 24)" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}
