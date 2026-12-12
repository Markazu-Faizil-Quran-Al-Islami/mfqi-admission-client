import { cva } from "class-variance-authority"

// The button classes alone, without Base UI, so a Server Component can style a link as a button
// (buttonVariants on <a>) without sending the Button component to the browser: Next.js ships
// every client module a page imports, used or not. src/components/ui/button.tsx re-exports it.
//
// DESIGN.md §7: pills, 700, one primary button per section. Links that look like buttons use
// `buttonVariants` on <Link>. Heights: 48px in forms and the admin (default), 52px in the hero
// and the admission band (lg), 46px in the header (header; 48px on phones, §7).
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2.5 rounded-full border-transparent font-bold whitespace-nowrap transition-colors select-none disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-loading:cursor-wait data-loading:opacity-100 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        primary: "bg-action text-on-action hover:bg-action-hover active:bg-action-hover",
        // The primary button on --bg-dark, in both modes: lime with --on-lime text.
        "primary-on-dark": "bg-lime text-on-lime hover:bg-lime-hover active:bg-lime-hover",
        // The 1.5px line is drawn inside, so it does not change the button's size.
        outline:
          "bg-transparent text-primary shadow-[inset_0_0_0_1.5px_var(--color-primary)] hover:bg-surface-muted active:bg-surface-muted",
        "outline-light":
          "bg-transparent text-inverse shadow-[inset_0_0_0_1.5px_var(--edge-on-dark)] hover:bg-hover-on-dark active:bg-hover-on-dark",
        // On --bg-dark: no box, white 600, an icon before the label where the old site had a symbol.
        "text-on-dark": "px-1.5! font-semibold text-inverse underline-offset-4 hover:underline active:underline",
        ghost: "font-semibold text-body hover:bg-surface-muted hover:text-heading active:bg-surface-muted",
        danger:
          "bg-transparent text-error shadow-[inset_0_0_0_1.5px_var(--error)] hover:bg-error-bg active:bg-error-bg",
        // Only inside a confirm dialog (DESIGN.md §7).
        "danger-filled": "bg-error text-surface hover:opacity-90 active:opacity-90",
      },
      size: {
        default: "min-h-12 px-6.5",
        lg: "min-h-13 px-7.5",
        header: "min-h-12 px-6.5 md:min-h-11.5",
        sm: "min-h-12 px-5 text-sm md:min-h-11",
        icon: "size-12 md:size-11 [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
)

export { buttonVariants }
