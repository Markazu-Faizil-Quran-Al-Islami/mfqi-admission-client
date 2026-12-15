import { randomBytes } from "node:crypto";

import { describe, expect, it } from "vitest";

import { brotliSize, JS_BUDGETS, KIB, measureRoutes, overBudget, type Lhr } from "../../scripts/js-budget";

function lhr(url: string, scripts: { url: string; transferSize?: number; resourceType?: string }[]): Lhr {
  return {
    finalDisplayedUrl: url,
    audits: {
      "network-requests": {
        details: { items: scripts.map((s) => ({ resourceType: "Script", ...s })) },
      },
    },
  };
}

const files: Record<string, Buffer> = {
  "chunks/a.js": Buffer.from("console.log('a');".repeat(500)),
  "chunks/b.js": Buffer.from("console.log('b');".repeat(50)),
};
const read = (p: string) => {
  const f = files[p];
  if (!f) throw new Error(`no build file ${p}`);
  return f;
};

describe("the JavaScript budget", () => {
  it("is 150 KiB for each of the 24 site pages and the Bengali sub-pages, and 190 KiB for /apply and /status, brotli", () => {
    const site = ["", "/about", "/departments", "/achievements", "/media", "/gallery", "/admission", "/contact"].flatMap(
      (p) => [p || "/", `/en${p}`, `/ar${p}`],
    );
    expect(JS_BUDGETS).toEqual({
      ...Object.fromEntries(site.map((p) => [p, 150 * KIB])),
      "/pledges": 150 * KIB,
      "/terms": 150 * KIB,
      "/privacy": 150 * KIB,
      "/apply": 190 * KIB,
      "/status": 190 * KIB,
    });
  });

  it("counts each loaded script's brotli size from the build, not the gzip transfer size", () => {
    const [home] = measureRoutes(
      [
        lhr("http://localhost:3000/", [
          { url: "http://localhost:3000/_next/static/chunks/a.js", transferSize: 99999 },
          { url: "http://localhost:3000/_next/static/chunks/b.js", transferSize: 99999 },
          { url: "http://localhost:3000/", resourceType: "Document", transferSize: 5000 },
        ]),
      ],
      read,
    );
    expect(home.route).toBe("/");
    expect(home.bytes).toBe(brotliSize(files["chunks/a.js"]) + brotliSize(files["chunks/b.js"]));
    expect(home.scripts.every((s) => s.source === "build")).toBe(true);
  });

  it("reads Vercel's /_next/static/immutable/ paths and escaped names from the same build folder", () => {
    files["chunks/%5Bx%5D.js"] = Buffer.from("x");
    files["chunks/[x].js"] = Buffer.from("y".repeat(10));
    const [r] = measureRoutes(
      [lhr("https://mfqi.org/", [
        { url: "https://mfqi.org/_next/static/immutable/chunks/a.js" },
        { url: "https://mfqi.org/_next/static/chunks/%5Bx%5D.js" },
      ])],
      read,
    );
    expect(r.bytes).toBe(brotliSize(files["chunks/a.js"]) + brotliSize(files["chunks/[x].js"]));
  });

  it("counts a third-party script with the size its server sent", () => {
    const [r] = measureRoutes(
      [lhr("http://localhost:3000/apply", [{ url: "https://challenges.cloudflare.com/turnstile/v0/api.js", transferSize: 20000 }])],
      read,
    );
    expect(r).toMatchObject({ route: "/apply", bytes: 20000, budget: 190 * KIB });
    expect(r.scripts[0].source).toBe("transfer");
  });

  it("keeps the largest run per route", () => {
    const results = measureRoutes(
      [
        lhr("http://localhost:3000/", [{ url: "http://localhost:3000/_next/static/chunks/b.js" }]),
        lhr("http://localhost:3000/", [
          { url: "http://localhost:3000/_next/static/chunks/a.js" },
          { url: "http://localhost:3000/_next/static/chunks/b.js" },
        ]),
        lhr("http://localhost:3000/apply/success", []),
      ],
      read,
    );
    expect(results.map((r) => [r.route, r.runs, r.scripts.length])).toEqual([
      ["/", 2, 2],
      ["/apply/success", 1, 0],
    ]);
    expect(results[1].budget).toBeUndefined();
  });

  it("flags a page over its budget", () => {
    files["chunks/big.js"] = randomBytes(151 * KIB); // random bytes do not compress
    const results = measureRoutes(
      [lhr("http://localhost:3000/", [{ url: "http://localhost:3000/_next/static/chunks/big.js" }])],
      read,
    );
    expect(overBudget(results).map((r) => r.route)).toEqual(["/"]);
  });
});
