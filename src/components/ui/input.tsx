import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

// DESIGN.md §7: 48px tall, 1px field border, --radius-field, surface background. The focus ring
// is the global one (globals.css). aria-invalid turns the border to the error color.
// Read-only is matched by the attribute: :read-only also matches every <select> and button.
export const fieldControl =
  "w-full min-w-0 rounded-md border border-field bg-surface px-4 text-base text-body transition-colors placeholder:text-muted hover:border-body disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-50 [&[readonly]]:border-transparent [&[readonly]]:bg-surface-muted [&[readonly]]:hover:border-transparent aria-invalid:border-error aria-invalid:hover:border-error"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        fieldControl,
        "h-12 file:me-3 file:h-9 file:rounded-full file:border-0 file:bg-surface-muted file:px-3 file:text-sm file:font-medium file:text-heading",
        className
      )}
      {...props}
    />
  )
}

export { Input }
