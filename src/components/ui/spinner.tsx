import { cn } from "@/lib/utils";

type Props = {
  /**
   * What screen readers hear (content/ui.json → loading). Leave it out only where the
   * spinner sits beside text that already says what is happening, such as inside a button
   * whose label stays: then the spinner is hidden from screen readers.
   */
  label?: string;
  className?: string;
};

/** A ring that turns (DESIGN.md §7). It stops turning under prefers-reduced-motion. */
export function Spinner({ label, className }: Props) {
  const svg = (
    <svg
      data-slot="spinner"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={cn("size-4 shrink-0 animate-spin", className)}
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
  if (!label) return svg;
  return (
    <span role="status" className="inline-flex items-center">
      {svg}
      <span className="sr-only">{label}</span>
    </span>
  );
}
