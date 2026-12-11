"use client"

import { CircleCheckIcon, InfoIcon, OctagonXIcon, TriangleAlertIcon } from "lucide-react"
import { useTheme } from "next-themes"
import { useSyncExternalStore } from "react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

import { Spinner } from "@/components/ui/spinner"

const PHONE = "(max-width: 760px)" // DESIGN.md §5: phone ≤ 760px

function subscribe(onChange: () => void) {
  const query = window.matchMedia(PHONE)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

// DESIGN.md §7: bottom-right on desktop, top on phones; success, error, info. Rendered only on
// screens that use toasts (never in the root layout), so its code stays off public pages.
// Every toast has a close button. An error toast is shown with `{ duration: Infinity }`, so it
// stays until it is closed, and a form error is never shown only in a toast.
const Toaster = ({ closeLabel, ...props }: ToasterProps & { /** content/ui.json → close */ closeLabel: string }) => {
  const { resolvedTheme } = useTheme()
  const phone = useSyncExternalStore(subscribe, () => window.matchMedia(PHONE).matches, () => false)

  return (
    <Sonner
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position={phone ? "top-center" : "bottom-right"}
      className="toaster group"
      closeButton
      icons={{
        success: <CircleCheckIcon className="size-5 text-success" />,
        info: <InfoIcon className="size-5 text-info" />,
        warning: <TriangleAlertIcon className="size-5 text-warning" />,
        error: <OctagonXIcon className="size-5 text-error" />,
        loading: <Spinner className="size-5" />,
      }}
      style={
        {
          "--normal-bg": "var(--bg-surface)",
          "--normal-text": "var(--text-body)",
          "--normal-border": "var(--border)",
          "--success-bg": "var(--success-bg)",
          "--success-text": "var(--success)",
          "--success-border": "var(--border)",
          "--error-bg": "var(--error-bg)",
          "--error-text": "var(--error)",
          "--error-border": "var(--border)",
          "--info-bg": "var(--info-bg)",
          "--info-text": "var(--info)",
          "--info-border": "var(--border)",
          "--border-radius": "var(--radius-field)",
        } as React.CSSProperties
      }
      toastOptions={{
        duration: 8000,
        closeButtonAriaLabel: closeLabel,
        classNames: {
          // Room on the right for the close button, which sits inside the toast.
          toast: "font-sans text-md shadow-lg !pe-15 md:!pe-12",
          // 44px on phones (a touch target), 32px above. Sonner hangs it over the top-left corner;
          // here it stays inside the toast, at the top right.
          closeButton:
            "!top-1 !right-1 !left-auto !size-11 md:!top-2 md:!right-2 md:!size-8 !transform-none !rounded-full !border-0 !bg-transparent hover:!bg-surface-muted [&_svg]:!size-4",
          description: "text-sm",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
