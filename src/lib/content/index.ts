// The app's only way to read content/ (docs/03-CONTENT.md).
//
// The JSON files are imported statically, so they are part of the build; each one is
// validated once, when this module is first loaded. Public pages are prerendered at build
// time, so a missing or misspelled key fails `npm run build`, not a visitor's page.
//
// Server-only: this keeps Zod and the whole content set out of the browser's JavaScript.
// A Client Component receives the strings it needs as props from a Server Component.
import "server-only";

import departmentsJson from "../../../content/departments.sample.json";
import formJson from "../../../content/form.json";
import locationsJson from "../../../content/locations.json";
import messagesJson from "../../../content/messages.json";
import homeArJson from "../../../content/home/ar.json";
import homeBnJson from "../../../content/home/bn.json";
import homeDataJson from "../../../content/home/data.json";
import homeEnJson from "../../../content/home/en.json";
import siteArJson from "../../../content/site/ar.json";
import siteBnJson from "../../../content/site/bn.json";
import siteDataJson from "../../../content/site/data.json";
import siteEnJson from "../../../content/site/en.json";
import applyJson from "../../../content/pages/apply.json";
import legalJson from "../../../content/pages/legal.json";
import statusJson from "../../../content/pages/status.json";
import adminJson from "../../../content/admin.json";
import pdfJson from "../../../content/pdf.json";
import pledgesJson from "../../../content/pledges.json";
import siteJson from "../../../content/site.json";
import uiJson from "../../../content/ui.json";

import { parseContent } from "./schemas";

export const site = parseContent("site.json", siteJson);
export const form = parseContent("form.json", formJson);
export const pledges = parseContent("pledges.json", pledgesJson);
export const pdf = parseContent("pdf.json", pdfJson);
// Checked by adminSchema (every leaf a non-empty string); typed by the file itself.
export const admin = parseContent("admin.json", adminJson) as unknown as typeof adminJson;
export const locations = parseContent("locations.json", locationsJson);
export const messages = parseContent("messages.json", messagesJson);
export const applyPage = parseContent("pages/apply.json", applyJson);
export const statusPage = parseContent("pages/status.json", statusJson);
/** The home page in its three languages (docs/11-HOMEPAGE.md §2), and what they share. */
export const home = {
  bn: parseContent("home/bn.json", homeBnJson),
  en: parseContent("home/en.json", homeEnJson),
  ar: parseContent("home/ar.json", homeArJson),
} as const;
export const homeData = parseContent("home/data.json", homeDataJson);
export type HomeLang = keyof typeof home;
/** The multi-page site's new words in three languages, and the state of its sample sections. */
export const siteText = {
  bn: parseContent("site/bn.json", siteBnJson),
  en: parseContent("site/en.json", siteEnJson),
  ar: parseContent("site/ar.json", siteArJson),
} as const;
export const siteData = parseContent("site/data.json", siteDataJson);
export const legalPages = parseContent("pages/legal.json", legalJson);
export const ui = parseContent("ui.json", uiJson);
/** Sample departments for local work and tests only; never shown as the madrasa's real list. */
export const sampleDepartments = parseContent("departments.sample.json", departmentsJson);

export type {
  FormContent,
  FormField,
  ApplyPageContent,
  HomeContent,
  HomeData,
  HomeIcon,
  HomeRun,
  LegalPagesContent,
  LocationsContent,
  MessagesContent,
  PledgesContent,
  SampleDepartmentsContent,
  SampleSection,
  SiteText,
  SiteContent,
  UiContent,
} from "./schemas";
