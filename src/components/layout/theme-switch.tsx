import { MoonIcon, SunIcon } from "lucide-react";

import { cn } from "@/lib/utils";

import { ThemeToggle } from "./theme-toggle";

type Props = {
  /** content/ui.json → theme.to_dark (or the home page's ui.to_dark), shown in light mode */
  toDark: string;
  /** content/ui.json → theme.to_light (or the home page's ui.to_light), shown in dark mode */
  toLight: string;
  /** "band" on the dark band or the top bar (DESIGN.md §7): white icon and white focus ring */
  tone?: "surface" | "band";
  className?: string;
};

/**
 * One 44×44 button that switches between light and dark mode. What it shows is decided by
 * the `.dark` class in CSS, not by React state, so the first paint is right before the
 * script runs and there is no hydration mismatch. A Server Component: only the click handler
 * (theme-toggle.tsx) goes to the browser.
 */
export function ThemeSwitch({ toDark, toLight, tone = "surface", className }: Props) {
  return (
    <ThemeToggle
      className={cn(
        "inline-flex size-12 shrink-0 md:size-11 items-center justify-center rounded-full transition-colors [&_svg]:size-5",
        tone === "band"
          ? "text-inverse hover:bg-hover-on-dark"
          : "text-body hover:bg-surface-muted hover:text-heading",
        className,
      )}
    >
      <MoonIcon aria-hidden className="dark:hidden" />
      <SunIcon aria-hidden className="hidden dark:block" />
      <span className="sr-only dark:hidden">{toDark}</span>
      <span className="sr-only hidden dark:inline">{toLight}</span>
    </ThemeToggle>
  );
}
