// After `next build`: what search engines read in the prerendered HTML (owner, 2026-12-13).
// - /, /en, /ar: exactly one JSON-LD block, which parses, whose url, logo and image are absolute
//   https addresses; one H1; a canonical and the hreflang alternates.
// - every public page: no "noindex".
// Run by CI with NEXT_PUBLIC_SITE_URL set, so the addresses are the Production ones.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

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

for (const [route, file] of Object.entries({ ...homes, ...others })) {
  const html = read(route, file);
  if (html && /<meta name="robots" content="[^"]*noindex/.test(html)) fail(`${route}: a public page says noindex`);
}

if (failed) process.exit(1);
console.log("Structured data, H1, canonical and hreflang on the home pages; no noindex on a public page.");
