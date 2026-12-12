import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { type VariantProps } from "class-variance-authority"

import { buttonVariants } from "@/components/ui/button-variants"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    /**
     * Shows a spinner before the label, keeps the label, and disables the button (DESIGN.md §7).
     * The button keeps its full colour, so it does not read as "not allowed", and keeps focus.
     */
    loading?: boolean
    /**
     * Words a screen reader hears while the button loads, such as content/form.json →
     * submit_pending. The visible label never changes (DESIGN.md §7); these words go to a status
     * region beside the button, which is always present so the change is announced.
     */
    loadingLabel?: string
  }

function Button({
  className,
  variant = "primary",
  size = "default",
  loading = false,
  loadingLabel,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const button = (
    <ButtonPrimitive
      data-slot="button"
      data-loading={loading || undefined}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      focusableWhenDisabled={loading || undefined}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </ButtonPrimitive>
  )
  if (loadingLabel === undefined) return button
  return (
    <>
      {button}
      <span role="status" data-slot="button-status" className="sr-only">
        {loading ? loadingLabel : ""}
      </span>
    </>
  )
}

export { Button, buttonVariants }
