import type { Metadata, Viewport } from "next";
import { Anek_Bangla } from "next/font/google";

import { ThemeProvider } from "@/components/theme-provider";
import { site } from "@/lib/content";

import "./globals.css";

// Anek Bangla, the one family of every page (DESIGN.md §4, docs/00-PERFORMANCE.md §3): Bengali
// and English. Self-hosted at build time; no request goes to Google at run time. A variable
// font: one file per subset carries the weights 400–700. Preloaded. The Arabic families load
// only where they are used (src/fonts/).
const anekBangla = Anek_Bangla({
  subsets: ["bengali", "latin"],
  display: "swap",
  variable: "--font-anek-bangla",
});

export const metadata: Metadata = {
  title: {
    default: site.institution.name_bn,
    template: `%s | ${site.institution.name_bn}`,
  },
};

// The browser bar takes the page background (--bg-page). A <meta> cannot read a CSS variable,
// so the two values are written here; tests/unit/design-tokens.test.ts checks them against
// globals.css. It follows the device setting, like the theme until the switch is used.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f8fa" },
    { media: "(prefers-color-scheme: dark)", color: "#061c25" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // next-themes sets the class on <html> before the first paint, so React's hydration
    // check is told to expect it (one level deep only).
    <html lang="bn" suppressHydrationWarning className={anekBangla.variable}>
      <body className="flex min-h-dvh flex-col antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
