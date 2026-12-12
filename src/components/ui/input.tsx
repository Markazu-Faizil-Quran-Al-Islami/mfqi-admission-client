import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { fieldControl } from "@/components/ui/field-control"
import { cn } from "@/lib/utils"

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
