import { cn } from "@/lib/utils"

type Tone = "band" | "surface"

const line: Record<Tone, string> = {
  // Gold on the dark band (DESIGN.md §3: --color-accent-soft for frame lines on --bg-dark)
  band: "border-accent-soft",
  // Gold on a light surface: lines only, never text (DESIGN.md §3)
  surface: "border-accent",
}

type FrameProps = {
  tone?: Tone
  /** "arch": the mihrab arch (DESIGN.md §8.2) — one use on the public site, one in the admin */
  shape?: "rect" | "arch"
  className?: string
  /** Classes for the inner box, which holds the content */
  innerClassName?: string
  children: React.ReactNode
}

/**
 * The thin gold double-line frame of the paper form (DESIGN.md §8.1): two 1px lines, 4px apart.
 * With shape="arch" it takes the mihrab arch (--radius-arch); the inner line follows the outer.
 */
export function DoubleFrame({ tone = "band", shape = "rect", className, innerClassName, children }: FrameProps) {
  const outer = shape === "arch" ? "rounded-arch" : "rounded-sm"
  // The inner corner is the outer radius minus the 4px gap, so the two lines stay parallel.
  const inner = shape === "arch" ? "rounded-arch" : "rounded-[2px]"
  return (
    <div data-slot="double-frame" className={cn("border p-1", line[tone], outer, className)}>
      <div className={cn("h-full border", line[tone], inner, innerClassName)}>{children}</div>
    </div>
  )
}

type ArchProps = {
  /** Draw the gold double line around the arch */
  framed?: boolean
  tone?: Tone
  className?: string
  children: React.ReactNode
}

/**
 * The mihrab arch (DESIGN.md §8.2): a niche, a full semicircle on straight sides. It is at least
 * 3:4 (taller than wide) and grows with its content; the content sits in the shaft below the
 * curve. Not for cards in general.
 */
export function Arch({ framed = false, tone = "surface", className, children }: ArchProps) {
  const body = (
    <div
      data-slot="arch"
      className={cn(
        "flex aspect-[3/4] flex-col justify-center rounded-arch px-6 pt-[40%] pb-8",
        tone === "surface" ? "bg-surface text-body" : "text-inverse",
        !framed && className,
      )}
    >
      {children}
    </div>
  )
  if (!framed) return body
  return (
    <DoubleFrame tone={tone} shape="arch" className={className} innerClassName="overflow-hidden">
      {body}
    </DoubleFrame>
  )
}
