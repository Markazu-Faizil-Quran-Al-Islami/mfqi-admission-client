// After `next build`: each public page loads its fonts once, and only the ones it uses
// (docs/00-PERFORMANCE.md §3). For every prerendered public page it reads the stylesheets the
// page links and the fonts it preloads, and fails when:
// - two @font-face rules the page loads declare the same family, weight, style and unicode-range
//   with different files (the later one wins, so the browser fetches both: until 2026-12-15 each
//   page downloaded Anek Bangla twice, about 195 KiB);
// - a Bengali or English page preloads an Arabic font (Noto Naskh Arabic, Aref Ruqaa, Amiri);
// - a page preloads Amiri or Aref Ruqaa (never preloaded) or a file no stylesheet it loads names.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { ALL_PATHS } from "../src/lib/site-pages";

const next = path.join(process.cwd(), ".next");
const app = path.join(next, "server", "app");
const htmlFile = (p: string) => path.join(app, p === "/" ? "index.html" : `${p.slice(1)}.html`);

const ARABIC = ["Noto Naskh Arabic", "Aref Ruqaa", "Amiri"];
const NEVER_PRELOADED = ["Aref Ruqaa", "Amiri"];
const OTHER_PUBLIC = ["/apply", "/status", "/pledges", "/terms", "/privacy"];

/** Known and recorded (docs/review/DECISIONS.md D6-16): /apply and /status use Amiri for the form's
 * Arabic labels, and the build puts Amiri's CSS in one chunk with /ar's fonts, so these two pages
 * preload Noto Naskh Arabic (92 KiB). Every page did until 2026-12-15. The one setting that
 * separates them (cssChunking "graph") made /ar 1 s slower; Phase 8 looks for another way. */
const KNOWN_ARABIC_PRELOAD = new Set(["/apply", "/status"]);

type Face = { family: string; key: string; file: string; sheet: string };

/** The @font-face rules of one stylesheet, keyed by what makes two of them the same face. */
function faces(sheet: string): Face[] {
  const css = readFileSync(path.join(next, sheet.replace(/^\/_next\//, "")), "utf8");
  return [...css.matchAll(/@font-face\{([^}]*)\}/g)].flatMap((m) => {
    const get = (prop: string) => m[1].match(new RegExp(`(?:^|;)${prop}:([^;]*)`))?.[1]?.trim() ?? "";
    const file = m[1].match(/url\(([^)]*)\)/)?.[1];
    if (!file) return []; // a fallback face (local font, size-adjust), no download
    const family = get("font-family").replace(/["']/g, "");
    return [{ family, key: [family, get("font-weight"), get("font-style"), get("unicode-range")].join(" | "), file: path.basename(file), sheet }];
  });
}

let failed = false;
const fail = (msg: string) => {
  failed = true;
  console.error(`  ✗ ${msg}`);
};

const pages = [...ALL_PATHS.map((p) => ({ path: p.path, lang: p.lang as string })), ...OTHER_PUBLIC.map((p) => ({ path: p, lang: "bn" }))];
for (const { path: route, lang } of pages) {
  const file = htmlFile(route);
  if (!existsSync(file)) {
    fail(`${route}: no prerendered HTML at ${path.relative(process.cwd(), file)} (run next build first)`);
    continue;
  }
  const html = readFileSync(file, "utf8");
  const sheets = [...new Set([...html.matchAll(/<link rel="stylesheet" href="([^"]+\.css)"/g)].map((m) => m[1]))];
  const loaded = sheets.flatMap(faces);
  const preloaded = [...new Set([...html.matchAll(/\/_next\/static\/media\/([^"\\]+\.woff2)/g)].map((m) => m[1]))].filter((f) =>
    new RegExp(`(?:rel="preload"[^>]*${f.replace(/\./g, "\\.")}|HL\\[\\\\"/_next/static/media/${f.replace(/\./g, "\\.")})`).test(html),
  );

  const byKey = new Map<string, Face>();
  for (const face of loaded) {
    const seen = byKey.get(face.key);
    if (seen && seen.file !== face.file) fail(`${route}: ${face.key} is declared twice (${seen.file} in ${seen.sheet}, ${face.file} in ${face.sheet})`);
    byKey.set(face.key, face);
  }
  for (const f of preloaded) {
    const face = loaded.find((x) => x.file === f);
    if (!face) fail(`${route}: preloads ${f}, which no stylesheet of the page uses`);
    else if (NEVER_PRELOADED.includes(face.family)) fail(`${route}: preloads ${face.family}, which is never preloaded`);
    else if (lang !== "ar" && ARABIC.includes(face.family) && !(KNOWN_ARABIC_PRELOAD.has(route) && face.family === "Noto Naskh Arabic"))
      fail(`${route}: a ${lang} page preloads ${face.family}`);
  }
  console.log(`${route}: ${sheets.length} stylesheets, ${loaded.length} font files declared, ${preloaded.length} preloaded`);
}

if (failed) {
  console.error("\nFont loading check failed (docs/00-PERFORMANCE.md §3).");
  process.exit(1);
}
console.log("\nEvery public page declares each font once and preloads only its own.");
