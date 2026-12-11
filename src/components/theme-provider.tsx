"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/**
 * Light and dark mode (DESIGN.md §3) through next-themes with the class strategy: `.dark` on
 * <html>. It follows the device setting until the visitor chooses, and remembers the choice.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>
      {children}
    </NextThemesProvider>
  );
}
