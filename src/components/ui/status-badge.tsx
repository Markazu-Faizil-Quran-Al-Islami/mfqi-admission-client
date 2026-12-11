import {
  BadgeCheckIcon,
  BanIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  HourglassIcon,
  UserXIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react"

import { Badge, type badgeVariants } from "@/components/ui/badge"
import type { Enums } from "@/lib/supabase/database.types"
import type { VariantProps } from "class-variance-authority"

/**
 * An application's status, plus `exam_done`: what a family sees on /status while the exam is
 * over and the result is not yet published (content/messages.json → status_labels).
 */
export type DisplayStatus = Enums<"application_status"> | "exam_done"

type Look = { variant: NonNullable<VariantProps<typeof badgeVariants>["variant"]>; icon: LucideIcon }

/** DESIGN.md §7: icon + label, never color alone. */
export const STATUS_LOOK: Record<DisplayStatus, Look> = {
  pending: { variant: "info", icon: ClockIcon },
  exam_scheduled: { variant: "warning", icon: CalendarIcon },
  exam_done: { variant: "info", icon: HourglassIcon },
  passed: { variant: "success", icon: CheckIcon },
  failed: { variant: "error", icon: XIcon },
  absent: { variant: "error", icon: UserXIcon },
  admitted: { variant: "action", icon: BadgeCheckIcon },
  cancelled: { variant: "muted", icon: BanIcon },
}

/**
 * DESIGN.md §7: where a family reads the result (/status and the result sheet), "failed" and
 * "absent" are neutral: muted text on --bg-muted, the same icon and label. The admin keeps
 * the error look for both.
 */
const FAMILY_LOOK: Partial<Record<DisplayStatus, Look>> = {
  failed: { variant: "muted", icon: XIcon },
  absent: { variant: "muted", icon: UserXIcon },
}

type Props = {
  status: DisplayStatus
  /** content/messages.json → status_labels[status] */
  label: string
  /** "family" on pages a family reads (/status, the result sheet); "staff" (default) in the admin */
  audience?: "staff" | "family"
  className?: string
}

export function StatusBadge({ status, label, audience = "staff", className }: Props) {
  const { variant, icon: Icon } = (audience === "family" && FAMILY_LOOK[status]) || STATUS_LOOK[status]
  return (
    <Badge variant={variant} data-status={status} data-audience={audience} className={className}>
      <Icon aria-hidden strokeWidth={2.5} />
      {label}
    </Badge>
  )
}
