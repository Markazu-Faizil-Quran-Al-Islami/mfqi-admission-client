// npm run perf:js — after `lhci collect` (or `lhci autorun`) on a production build.
// Checks first-load JavaScript per route against docs/00-PERFORMANCE.md §4, as Vercel
// serves it (brotli). See scripts/js-budget.ts for how it is measured.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { KIB, measureRoutes, overBudget, type Lhr } from "./js-budget";

const root = process.cwd();
const lhciDir = path.join(root, ".lighthouseci");
const staticDir = path.join(root, ".next", "static");

const kib = (bytes: number) => `${(bytes / KIB).toFixed(1)} KiB`;

let files: string[] = [];
try {
  files = readdirSync(lhciDir).filter((f) => /^lhr-.*\.json$/.test(f));
} catch {
  // reported below
}
if (files.length === 0) {
  console.error("No Lighthouse results in .lighthouseci/. Run `npx lhci collect` on a production build first.");
  process.exit(1);
}

const lhrs = files.map((f) => JSON.parse(readFileSync(path.join(lhciDir, f), "utf8")) as Lhr);
const results = measureRoutes(lhrs, (file) => readFileSync(path.join(staticDir, file)));

console.log("First-load JavaScript, brotli as Vercel serves it (docs/00-PERFORMANCE.md §4)\n");
for (const r of results) {
  const verdict =
    r.budget === undefined ? "no JavaScript budget" : r.bytes <= r.budget ? "within budget" : "OVER BUDGET";
  const limit = r.budget === undefined ? "" : ` / ${kib(r.budget)}`;
  console.log(`${r.route}: ${kib(r.bytes)} (${r.bytes} bytes)${limit} — ${verdict} [${r.scripts.length} scripts, ${r.runs} runs]`);
  for (const s of [...r.scripts].sort((a, b) => b.bytes - a.bytes)) {
    console.log(`    ${String(s.bytes).padStart(7)}  ${s.url}${s.source === "transfer" ? " (third party, as transferred)" : ""}`);
  }
}

const over = overBudget(results);
if (over.length > 0) {
  console.error(`\n${over.length} page(s) over the JavaScript budget. Fix the cause; never raise the budget.`);
  process.exit(1);
}
console.log("\nJavaScript budget met.");
