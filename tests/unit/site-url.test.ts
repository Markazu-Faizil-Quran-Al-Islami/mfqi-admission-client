// The site's address comes only from NEXT_PUBLIC_SITE_URL (docs/10-OPEN-ITEMS.md I-7: production
// https://mfqi.org, set by the owner in Vercel). No code or content names the domain, so changing
// the address never needs a code change.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? files(full) : [full];
  });

describe("the site's address", () => {
  it("is named by no file in src/, content/, scripts/ or the config", () => {
    const sources = [...files("src"), ...files("content"), ...files("scripts"), "next.config.ts", "lighthouserc.json"]
      .filter((f) => /\.(tsx?|json|css|mjs|cjs)$/.test(f));
    const named = sources.filter((f) => /\bmfqi\.org\b/i.test(readFileSync(f, "utf8").replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "")));
    expect(named).toEqual([]);
  });

  it("comes from NEXT_PUBLIC_SITE_URL", () => {
    expect(readFileSync("src/components/layout/root-document.tsx", "utf8")).toMatch(/process\.env\.NEXT_PUBLIC_SITE_URL/);
  });
});
