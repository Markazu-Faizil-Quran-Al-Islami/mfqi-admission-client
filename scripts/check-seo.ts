// After `next build`: what search engines read in the prerendered HTML (owner, 2026-12-13).
// - /, /en, /ar: exactly one JSON-LD block, which parses, whose url, logo and image are absolute
//   https addresses; one H1; a canonical and the hreflang alternates.
// - the 21 other pages of the site (/about, /en/about …; docs/plans/site-pages.md §8): no JSON-LD,
//   one H1, a title and a description, an absolute canonical that is the page itself, and the
//   hreflang alternates to its two other languages and x-default (Bengali).
// - every public page: no "noindex".
// Run by CI with NEXT_PUBLIC_SITE_URL set, so the addresses are the Production ones.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { ALL_PATHS, pagePath } from "../src/lib/site-pages";

const app = path.join(process.cwd(), ".next", "server", "app");
const homes = { "/": "index.html", "/en": "en.html", "/ar": "ar.html" };
const others = { "/apply": "apply.html", "/pledges": "pledges.html", "/terms": "terms.html", "/privacy": "privacy.html" };

let failed = false;
const fail = (msg: string) => {
  console.error(`✗ ${msg}`);
  failed = true;
};
const https = /^https:\/\/[^/\s]+\//;
const read = (route: string, file: string) => {
  const full = path.join(app, file);
  if (!existsSync(full)) {
    fail(`${route}: no prerendered HTML at ${full}`);
    return null;
  }
  return readFileSync(full, "utf8");
};

for (const [route, file] of Object.entries(homes)) {
  const html = read(route, file);
  if (!html) continue;
  const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  if (blocks.length !== 1) {
    fail(`${route}: ${blocks.length} JSON-LD blocks, expected 1`);
    continue;
  }
  let graph: Record<string, unknown>[] = [];
  try {
    graph = (JSON.parse(blocks[0]) as { "@graph": Record<string, unknown>[] })["@graph"];
  } catch (e) {
    fail(`${route}: the JSON-LD does not parse (${(e as Error).message})`);
    continue;
  }
  const org = graph.find((n) => n["@type"] === "EducationalOrganization");
  const site = graph.find((n) => n["@type"] === "WebSite");
  if (!org || !site) fail(`${route}: the JSON-LD lacks the WebSite or the EducationalOrganization`);
  for (const [node, keys] of [[site, ["url"]], [org, ["url", "logo", "image"]]] as const) {
    for (const key of keys) {
      const value = node?.[key];
      if (typeof value !== "string" || !https.test(value)) fail(`${route}: ${String(node?.["@type"])}.${key} is ${String(value)}, not an absolute https address`);
    }
  }
  const h1 = html.match(/<h1\b/g)?.length ?? 0;
  if (h1 !== 1) fail(`${route}: ${h1} H1 elements, expected 1`);
  if (!/<link rel="canonical" href="https:\/\//.test(html)) fail(`${route}: no absolute canonical`);
  for (const lang of ["bn", "en", "ar", "x-default"]) {
    if (!new RegExp(`<link rel="alternate" hrefLang="${lang}" href="https://`).test(html)) fail(`${route}: no hreflang ${lang}`);
  }
  if (!failed) console.log(`✓ ${route}: one JSON-LD block (${graph.map((n) => n["@type"]).join(", ")}), one H1, canonical and hreflang`);
}

const inner = Object.fromEntries(
  ALL_PATHS.filter((p) => p.page !== "home").map((p) => [p.path, `${p.path.slice(1)}.html`]),
);
const attr = (html: string, re: RegExp) => html.match(re)?.[1];
for (const { path: route, page } of ALL_PATHS.filter((p) => p.page !== "home")) {
  const html = read(route, inner[route]);
  if (!html) continue;
  const before: boolean = failed;
  failed = false;
  if (/application\/ld\+json/.test(html)) fail(`${route}: has JSON-LD; structured data stays on the home pages`);
  const h1 = html.match(/<h1\b/g)?.length ?? 0;
  if (h1 !== 1) fail(`${route}: ${h1} H1 elements, expected 1`);
  if (!/<title>[^<]+\|[^<]+<\/title>/.test(html)) fail(`${route}: no page title`);
  if (!attr(html, /<meta name="description" content="([^"]+)"/)) fail(`${route}: no description`);
  const canonical = attr(html, /<link rel="canonical" href="([^"]+)"/);
  if (!canonical || !https.test(canonical) || new URL(canonical).pathname !== route) fail(`${route}: canonical is ${canonical}`);
  for (const [lang, target] of [["bn", pagePath("bn", page)], ["en", pagePath("en", page)], ["ar", pagePath("ar", page)], ["x-default", pagePath("bn", page)]]) {
    const href = attr(html, new RegExp(`<link rel="alternate" hrefLang="${lang}" href="([^"]+)"`));
    if (!href || !https.test(href) || new URL(href).pathname !== target) fail(`${route}: hreflang ${lang} is ${href}, expected ${target}`);
  }
  if (!failed) console.log(`✓ ${route}: no JSON-LD, one H1, title, description, canonical and hreflang`);
  failed ||= before;
}

for (const [route, file] of Object.entries({ ...homes, ...others, ...inner })) {
  const html = read(route, file);
  if (html && /<meta name="robots" content="[^"]*noindex/.test(html)) fail(`${route}: a public page says noindex`);
}

if (failed) process.exit(1);
console.log("Structured data, H1, canonical and hreflang on the home pages; title, description, canonical and hreflang on the 21 other pages; no noindex on a public page.");
