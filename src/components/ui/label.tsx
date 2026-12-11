import * as React from "react"

import { cn } from "@/lib/utils"

// DESIGN.md §7: label above the field, 15px/500, heading color.
function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-md font-medium text-heading peer-disabled:cursor-not-allowed peer-disabled:opacity-50 has-disabled:cursor-not-allowed has-disabled:opacity-50 has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Label }
