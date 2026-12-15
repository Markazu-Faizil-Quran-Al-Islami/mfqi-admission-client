import { Anek_Bangla } from "next/font/google";

/**
 * Anek Bangla (DESIGN.md §4): Bengali and English. A variable font: one file per subset
 * carries the weights 400–700. Self-hosted at build time; no request goes to Google at run time.
 *
 * One declaration for every page, /ar included (docs/00-PERFORMANCE.md §3, 2026-12-15). A second,
 * not-preloaded copy for /ar declared the same family; the build merges all font CSS into one
 * chunk that every page loads, so that copy overrode this one and each page downloaded the
 * Bengali and Latin files twice (about 195 KiB), while /ar preloaded them anyway.
 */
export const anekBangla = Anek_Bangla({
  subsets: ["bengali", "latin"],
  display: "swap",
  variable: "--font-anek-bangla",
});
