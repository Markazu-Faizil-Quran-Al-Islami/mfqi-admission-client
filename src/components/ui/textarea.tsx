import * as React from "react"

import { fieldControl } from "@/components/ui/field-control"
import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(fieldControl, "field-sizing-content min-h-28 py-3", className)}
      {...props}
    />
  )
}

export { Textarea }
