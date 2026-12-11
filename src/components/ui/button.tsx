import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

// DESIGN.md §7. Min height 44px (48px on phones), padding 10px 20px, 15px/600, 6px radius.
// One primary button per section. Links that look like buttons use `buttonVariants` on <Link>.
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-sm border border-transparent text-md font-semibold whitespace-nowrap transition-colors select-none disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-loading:cursor-wait data-loading:opacity-100 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        primary: "bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-hover",
        outline:
          "border-primary bg-surface text-primary hover:bg-surface-muted active:bg-surface-muted",
        "outline-light":
          "border-accent-soft bg-transparent text-inverse hover:bg-hover-on-dark active:bg-hover-on-dark",
        ghost: "text-body hover:bg-surface-muted hover:text-heading active:bg-surface-muted",
        danger: "border-error bg-surface text-error hover:bg-error-bg active:bg-error-bg",
        // Only inside a confirm dialog (DESIGN.md §7).
        "danger-filled": "bg-error text-surface hover:opacity-90 active:opacity-90",
      },
      size: {
        default: "min-h-12 px-5 py-2.5 md:min-h-11",
        sm: "min-h-12 px-4 py-2 text-sm md:min-h-11",
        icon: "size-12 md:size-11 [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
)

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
