import type { Metadata, Viewport } from "next";

import { ThemeProvider } from "@/components/theme-provider";
import { cn } from "@/lib/utils";

import "@/app/globals.css";

/**
 * The address the site is served from (NEXT_PUBLIC_SITE_URL; production https://mfqi.org,
 * docs/10-OPEN-ITEMS.md I-7). A preview deployment without it falls back to its own Vercel
 * address, local work to localhost. Used for hreflang alternates and absolute URLs.
 */
export const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000"),
);

export const baseMetadata: Metadata = { metadataBase: siteUrl };

// The browser bar takes the page background (--bg-page). A <meta> cannot read a CSS variable,
// so the two values are written here; tests/unit/design-tokens.test.ts checks them against
// globals.css. It follows the device setting, like the theme until the switch is used.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f8fa" },
    { media: "(prefers-color-scheme: dark)", color: "#061c25" },
  ],
};

type Props = {
  lang: "bn" | "en" | "ar";
  /** The next/font `variable` classes this route loads (src/fonts/). */
  fonts: string[];
  children: React.ReactNode;
};

/**
 * The <html> and <body> of every root layout. The app has one root layout per language
 * (docs/11-HOMEPAGE.md §2): (site) Bengali, (en) English, (ar) Arabic right to left, and
 * (staff) Bengali for /dev/components and the admin. Each sets its own lang and dir here.
 */
export function RootDocument({ lang, fonts, children }: Props) {
  return (
    // next-themes sets the class on <html> before the first paint, so React's hydration
    // check is told to expect it (one level deep only).
    <html
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
      suppressHydrationWarning
      className={cn(fonts)}
    >
      <body className="flex min-h-dvh flex-col antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
