// The JavaScript budget of docs/00-PERFORMANCE.md §4, measured as Vercel serves it.
//
// Lighthouse CI runs against `next start`, which sends gzip. Vercel sends brotli, so the
// transfer sizes Lighthouse reports are not what a family downloads. This takes the scripts
// each Lighthouse run actually loaded (so `noModule` polyfills, which modern browsers skip,
// are not counted), reads each one from the build output, and compresses it with brotli
// quality 3. On 2026-12-11 that reproduced Vercel's served bytes for the home page's six
// scripts on registration.mfqi.org to within 3 bytes (145,910 computed, 145,913 served).
import { brotliCompressSync, constants } from "node:zlib";

import { ALL_PATHS } from "../src/lib/site-pages";

export const KIB = 1024;

/** First-load JavaScript per route, brotli (docs/00-PERFORMANCE.md §4). The three home pages share
 * one budget; /en and /ar are measured once Lighthouse CI audits them (Phase 2A). */
export const JS_BUDGETS: Record<string, number> = {
  // The 24 pages of the site (docs/plans/site-pages.md §10): the home page and the seven other
  // pages in Bengali, English and Arabic.
  ...Object.fromEntries(ALL_PATHS.map((p) => [p.path, 150 * KIB])),
  // The Bengali sub-pages share the home page's header and footer (owner, 2026-12-12)
  "/pledges": 150 * KIB,
  "/terms": 150 * KIB,
  "/privacy": 150 * KIB,
  "/apply": 190 * KIB,
  // Proposed for the owner to confirm (docs/review/DECISIONS.md, D5-13): the form page's budget.
  "/status": 190 * KIB,
};

export const BROTLI_QUALITY = 3;

export function brotliSize(bytes: Buffer): number {
  return brotliCompressSync(bytes, {
    params: {
      [constants.BROTLI_PARAM_QUALITY]: BROTLI_QUALITY,
      [constants.BROTLI_PARAM_SIZE_HINT]: bytes.length,
    },
  }).length;
}

/** The parts of a Lighthouse result (lhr) this check reads. */
export type Lhr = {
  finalDisplayedUrl: string;
  audits: {
    "network-requests": {
      details: { items: { url: string; resourceType?: string; transferSize?: number }[] };
    };
  };
};

export type ScriptSize = { url: string; bytes: number; source: "build" | "transfer" };
export type RouteResult = {
  route: string;
  bytes: number;
  budget: number | undefined;
  scripts: ScriptSize[];
  runs: number;
};

const STATIC_PREFIX = /^\/_next\/static\/(?:immutable\/)?(.+)$/;

/**
 * Brotli size of every script one Lighthouse run loaded. Scripts from the site's own build
 * are read through `readBuildFile` ("chunks/abc.js" → bytes); anything else (a third-party
 * script) counts with the transfer size Lighthouse saw, which its own server compressed.
 */
export function measureRun(lhr: Lhr, readBuildFile: (path: string) => Buffer): RouteResult {
  const page = new URL(lhr.finalDisplayedUrl);
  const scripts: ScriptSize[] = [];
  for (const item of lhr.audits["network-requests"].details.items) {
    if (item.resourceType !== "Script") continue;
    const url = new URL(item.url);
    const own = url.origin === page.origin ? STATIC_PREFIX.exec(decodeURIComponent(url.pathname)) : null;
    if (own) {
      scripts.push({ url: url.pathname, bytes: brotliSize(readBuildFile(own[1])), source: "build" });
    } else {
      scripts.push({ url: item.url, bytes: item.transferSize ?? 0, source: "transfer" });
    }
  }
  const route = page.pathname.replace(/\/$/, "") || "/";
  return {
    route,
    bytes: scripts.reduce((n, s) => n + s.bytes, 0),
    budget: JS_BUDGETS[route],
    scripts,
    runs: 1,
  };
}

/** One result per route: the largest of its runs, so a run that loaded more is not hidden. */
export function measureRoutes(lhrs: Lhr[], readBuildFile: (path: string) => Buffer): RouteResult[] {
  const byRoute = new Map<string, RouteResult>();
  for (const lhr of lhrs) {
    const run = measureRun(lhr, readBuildFile);
    const seen = byRoute.get(run.route);
    if (!seen) byRoute.set(run.route, run);
    else byRoute.set(run.route, { ...(run.bytes > seen.bytes ? run : seen), runs: seen.runs + 1 });
  }
  return [...byRoute.values()].sort((a, b) => a.route.localeCompare(b.route));
}

export function overBudget(results: RouteResult[]): RouteResult[] {
  return results.filter((r) => r.budget !== undefined && r.bytes > r.budget);
}
