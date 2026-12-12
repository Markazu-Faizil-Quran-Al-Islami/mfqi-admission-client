"use client";

import { useTheme } from "next-themes";

type Props = {
  className: string;
  /** The icons and the words, drawn on the server (theme-switch.tsx) */
  children: React.ReactNode;
};

/**
 * The browser half of the theme switch: one button that turns dark mode on or off. Everything
 * it shows comes from theme-switch.tsx, a Server Component, so the class merging and the icons
 * add no JavaScript to the page.
 */
export function ThemeToggle({ className, children }: Props) {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className={className}
    >
      {children}
    </button>
  );
}
