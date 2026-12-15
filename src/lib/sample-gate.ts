// The production gate for the sample sections (docs/plans/site-pages.md §6). Every public page is
// static, so this is decided when the page is built: a section still in "sample" is in the
// pages built here, in CI and on Vercel Preview, with its mark, and is left out of Production's
// build entirely (not in the HTML, the JavaScript or the page's length).
import "server-only";

import { siteData, type SampleSection } from "@/lib/content";

/** Production is the build Vercel makes for the live site; locally and in CI VERCEL_ENV is unset. */
const isProduction = () => process.env.VERCEL_ENV === "production";

/** The section's state: "ready" once the madrasa's real content is in (content/site/data.json). */
export const isSample = (id: SampleSection) => siteData.sections[id] !== "ready";

/** Whether a section is built into this page: always when ready; a sample only outside Production. */
export const showSection = (id: SampleSection) => !isSample(id) || !isProduction();
