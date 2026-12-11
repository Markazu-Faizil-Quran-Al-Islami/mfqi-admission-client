import { Amiri } from "next/font/google";

/**
 * Amiri (DESIGN.md §4): Arabic headings, the Arabic lines of content/site.json and the Arabic
 * labels of the admission form. Imported only by the components that show those lines, so it
 * reaches only the pages that use them (docs/00-PERFORMANCE.md §3). A few short lines: not
 * preloaded. Put `amiri.variable` on the element, then `font-arabic-heading` uses it.
 */
export const amiri = Amiri({
  weight: ["400", "700"],
  subsets: ["arabic"],
  display: "swap",
  preload: false,
  variable: "--font-amiri",
});
