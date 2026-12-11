import { StarPattern } from "@/components/decor/star-pattern"
import { cn } from "@/lib/utils"

type Props = {
  as?: "header" | "section" | "footer" | "div" | "aside"
  /** The star pattern behind the content (default on) */
  pattern?: boolean
  className?: string
  children: React.ReactNode
} & Omit<React.HTMLAttributes<HTMLElement>, "className" | "children">

/**
 * The dark band (DESIGN.md §8.1): public header and hero, admin sidebar, footer. White text,
 * and the `.band` class turns the focus ring white for everything inside.
 */
export function Band({ as: Tag = "div", pattern = true, className, children, ...props }: Props) {
  return (
    <Tag className={cn("band relative isolate overflow-hidden bg-band text-inverse", className)} {...props}>
      {pattern && <StarPattern />}
      {children}
    </Tag>
  )
}
