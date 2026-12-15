// After `next build`: every public page's HTML has exactly one og:image with an absolute https
// address and the share tags; the staff pages have none (owner, 2026-12-13). Run by CI with
// NEXT_PUBLIC_SITE_URL set, so the addresses are the Production ones.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { ALL_PATHS } from "../src/lib/site-pages";

const app = path.join(process.cwd(), ".next", "server", "app");
const pub: Record<string, string> = {
  "/": "index.html",
  "/en": "en.html",
  "/ar": "ar.html",
  "/pledges": "pledges.html",
  "/terms": "terms.html",
  "/privacy": "privacy.html",
  // The 21 other pages of the site (docs/plans/site-pages.md §8)
  ...Object.fromEntries(ALL_PATHS.filter((p) => p.page !== "home").map((p) => [p.path, `${p.path.slice(1)}.html`])),
};
const staff = { "/dev/components": "dev/components.html" };

const metas = (html: string, key: string) =>
  [...html.matchAll(/<meta\s+([^>]*?)\/?>/g)]
    .map((m) => m[1])
    .filter((a) => new RegExp(`(?:property|name)="${key}"`).test(a))
    .map((a) => a.match(/content="([^"]*)"/)?.[1] ?? "");

let failed = false;
const fail = (msg: string) => {
  console.error(`✗ ${msg}`);
  failed = true;
};

for (const [route, file] of Object.entries(pub)) {
  const full = path.join(app, file);
  if (!existsSync(full)) {
    fail(`${route}: no prerendered HTML at ${full}`);
    continue;
  }
  const html = readFileSync(full, "utf8");
  const images = metas(html, "og:image");
  if (images.length !== 1) fail(`${route}: ${images.length} og:image tags, expected 1`);
  else if (!/^https:\/\/[^/]+\/images\/brand\/share\.jpg$/.test(images[0])) fail(`${route}: og:image is ${images[0]}`);
  for (const key of ["og:image:width", "og:image:height", "og:image:alt", "og:title", "og:description", "og:url", "og:type", "og:site_name", "og:locale", "twitter:card", "twitter:image"]) {
    if (metas(html, key).length === 0) fail(`${route}: no ${key}`);
  }
  if (!failed) console.log(`✓ ${route}: og:image ${images[0]}`);
}

for (const [route, file] of Object.entries(staff)) {
  const full = path.join(app, file);
  if (existsSync(full) && /property="og:|name="twitter:/.test(readFileSync(full, "utf8"))) fail(`${route}: a staff page has share tags`);
}

if (failed) process.exit(1);
console.log("Share tags present on every public page; none on the staff pages.");
