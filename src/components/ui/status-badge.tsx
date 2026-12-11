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
  admitted: { variant: "primary", icon: BadgeCheckIcon },
  cancelled: { variant: "muted", icon: BanIcon },
}

type Props = {
  status: DisplayStatus
  /** content/messages.json → status_labels[status] */
  label: string
  className?: string
}

export function StatusBadge({ status, label, className }: Props) {
  const { variant, icon: Icon } = STATUS_LOOK[status]
  return (
    <Badge variant={variant} data-status={status} className={className}>
      <Icon aria-hidden strokeWidth={2.5} />
      {label}
    </Badge>
  )
}
