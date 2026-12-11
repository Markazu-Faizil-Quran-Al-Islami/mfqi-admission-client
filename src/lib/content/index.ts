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
import homeJson from "../../../content/pages/home.json";
import legalJson from "../../../content/pages/legal.json";
import pledgesJson from "../../../content/pledges.json";
import siteJson from "../../../content/site.json";
import uiJson from "../../../content/ui.json";

import { parseContent } from "./schemas";

export const site = parseContent("site.json", siteJson);
export const form = parseContent("form.json", formJson);
export const pledges = parseContent("pledges.json", pledgesJson);
export const locations = parseContent("locations.json", locationsJson);
export const messages = parseContent("messages.json", messagesJson);
export const homePage = parseContent("pages/home.json", homeJson);
export const legalPages = parseContent("pages/legal.json", legalJson);
export const ui = parseContent("ui.json", uiJson);
/** Sample departments for local work and tests only; never shown as the madrasa's real list. */
export const sampleDepartments = parseContent("departments.sample.json", departmentsJson);

export type {
  FormContent,
  FormField,
  HomePageContent,
  LegalPagesContent,
  LocationsContent,
  MessagesContent,
  PledgesContent,
  SampleDepartmentsContent,
  SiteContent,
  UiContent,
} from "./schemas";
