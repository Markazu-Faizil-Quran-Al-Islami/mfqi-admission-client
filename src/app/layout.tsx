import type { Metadata, Viewport } from "next";
import { Amiri, Noto_Sans_Bengali, Noto_Serif_Bengali } from "next/font/google";

import { ThemeProvider } from "@/components/theme-provider";
import { site } from "@/lib/content";

import "./globals.css";

// Three families only (DESIGN.md §4, docs/00-PERFORMANCE.md §3). Self-hosted at build time;
// no request goes to Google at run time. Only the text face is preloaded.
const sans = Noto_Sans_Bengali({
  weight: ["400", "500", "600"],
  subsets: ["bengali", "latin"],
  display: "swap",
  variable: "--font-noto-sans-bengali",
});
const serif = Noto_Serif_Bengali({
  weight: ["600", "700"],
  subsets: ["bengali", "latin"],
  display: "swap",
  preload: false,
  variable: "--font-noto-serif-bengali",
});
const arabic = Amiri({
  weight: ["400", "700"],
  subsets: ["arabic"],
  display: "swap",
  preload: false,
  variable: "--font-amiri",
});

export const metadata: Metadata = {
  title: { default: site.institution.name_bn, template: `%s | ${site.institution.name_bn}` },
};

// The browser bar takes the page background (--bg-page). A <meta> cannot read a CSS variable,
// so the two values are written here; tests/unit/design-tokens.test.ts checks them against
// globals.css. It follows the device setting, like the theme until the switch is used.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef2ee" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1614" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // next-themes sets the class on <html> before the first paint, so React's hydration
    // check is told to expect it (one level deep only).
    <html lang="bn" suppressHydrationWarning className={`${sans.variable} ${serif.variable} ${arabic.variable}`}>
      <body className="flex min-h-dvh flex-col antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
