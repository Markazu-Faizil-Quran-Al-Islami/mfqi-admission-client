// The action's per-IP limit (src/lib/forms/limits.ts; docs/06-SECURITY.md): 6 in 10 minutes.
import { describe, expect, it } from "vitest";

import { allowSubmit } from "@/lib/forms/limits";

describe("the per-IP limit", () => {
  it("allows six submissions in ten minutes, then refuses until the oldest is ten minutes old", () => {
    const t0 = 1_000_000;
    for (let i = 0; i < 6; i++) expect(allowSubmit("203.0.113.1", t0 + i)).toBe(true);
    expect(allowSubmit("203.0.113.1", t0 + 10)).toBe(false);
    expect(allowSubmit("203.0.113.2", t0 + 10)).toBe(true);
    expect(allowSubmit("203.0.113.1", t0 + 10 * 60 * 1000 + 1)).toBe(true);
  });

  it("never refuses a request without an address", () => {
    for (let i = 0; i < 10; i++) expect(allowSubmit(null)).toBe(true);
  });
});

describe("allowStatusCheck", () => {
  it("allows 15 checks per 10 minutes per address, apart from the form's limit", async () => {
    const { allowStatusCheck } = await import("@/lib/forms/limits");
    const t0 = 1_900_000_000_000;
    for (let i = 0; i < 15; i++) expect(allowStatusCheck("198.51.100.7", t0 + i)).toBe(true);
    expect(allowStatusCheck("198.51.100.7", t0 + 20)).toBe(false);
    expect(allowStatusCheck("198.51.100.7", t0 + 10 * 60 * 1000 + 1)).toBe(true);
  });
});
