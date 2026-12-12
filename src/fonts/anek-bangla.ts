import { Anek_Bangla } from "next/font/google";

/**
 * Anek Bangla (DESIGN.md §4): Bengali and English. A variable font: one file per subset
 * carries the weights 400–700. Self-hosted at build time; no request goes to Google at run time.
 *
 * Two loads of the same files (docs/00-PERFORMANCE.md §3):
 * - `anekBangla`, preloaded: the Bengali and English pages, where it is the text face.
 * - `anekBanglaQuiet`, not preloaded: /ar, where it only sets the words "বাংলা" and "English"
 *   of the language switch and Latin text such as the email address.
 */
export const anekBangla = Anek_Bangla({
  subsets: ["bengali", "latin"],
  display: "swap",
  variable: "--font-anek-bangla",
});

export const anekBanglaQuiet = Anek_Bangla({
  subsets: ["bengali", "latin"],
  display: "swap",
  preload: false,
  variable: "--font-anek-bangla",
});
