import * as React from "react"
import { ChevronDownIcon } from "lucide-react"

import { fieldControl } from "@/components/ui/field-control"
import { cn } from "@/lib/utils"

/**
 * The phone's own picker, styled as a field. Preferred on public pages (no JavaScript, and
 * long lists such as the 64 districts scroll natively). The admin may use the Select below.
 */
function NativeSelect({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <span data-slot="native-select" className="relative block w-full">
      <select
        className={cn(
          fieldControl,
          // While the empty first option is chosen the text is muted, so the select does not look answered.
          "h-12 appearance-none pe-11 has-[option[value='']:checked]:text-muted [&_option]:text-body",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDownIcon
        aria-hidden
        className="pointer-events-none absolute top-1/2 end-3 size-5 -translate-y-1/2 text-muted"
      />
    </span>
  )
}

export { NativeSelect }
