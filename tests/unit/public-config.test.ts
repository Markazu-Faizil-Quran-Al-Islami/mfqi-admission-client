// getPublicConfig() (docs/00-PERFORMANCE.md §1): the cache tag the admin renews, the fallback
// without a database, and the shape public.public_config() must return.
import { readFileSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

const rpc = vi.fn();
vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({ createClient: vi.fn(() => ({ rpc })) }));

const { cacheLife, cacheTag } = await import("next/cache");
const { createClient } = await import("@supabase/supabase-js");
const { fallbackPublicConfig, getPublicConfig } = await import("@/lib/public-config");

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("getPublicConfig()", () => {
  it("is cached for good under the tag the admin renews", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_SECRET_KEY", "");
    await getPublicConfig();
    expect(cacheLife).toHaveBeenCalledWith("max");
    expect(cacheTag).toHaveBeenCalledWith("public-config");
    const source = readFileSync("src/lib/public-config.ts", "utf8");
    expect(source).toMatch(/^import "server-only";$/m);
    expect(source).toMatch(/"use cache";/);
  });

  it("without the Supabase variables, shows registration closed and asks no database", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_SECRET_KEY", "");
    const config = await getPublicConfig();
    expect(config).toEqual(fallbackPublicConfig());
    expect(config.registration_open).toBe(false);
    expect(config.closed_message).toBe("যেকোনো প্রয়োজনে মাদরাসার নিচের নম্বরে যোগাযোগ করুন।");
    expect(config.contact_phones.length).toBeGreaterThan(0);
    expect(createClient).not.toHaveBeenCalled();
  });

  it("reads public_config() with the secret key and checks its shape", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SECRET_KEY", "sb_secret_test");
    const answer = {
      registration_open: true,
      closed_message: "বন্ধ",
      contact_phones: ["01777754011"],
      session_label: "১৪৪৮ হিজরী",
      departments: [{ id: "d1", name: "হিফজ বিভাগ", classes: [{ id: "c1", name: "হিফজ" }] }],
    };
    rpc.mockResolvedValueOnce({ data: answer, error: null });
    await expect(getPublicConfig()).resolves.toEqual(answer);
    expect(createClient).toHaveBeenCalledWith("https://example.supabase.co", "sb_secret_test", expect.anything());
    expect(rpc).toHaveBeenCalledWith("public_config");

    rpc.mockResolvedValueOnce({ data: { ...answer, registration_open: "yes" }, error: null });
    await expect(getPublicConfig()).rejects.toThrow();
  });

  it("fails without putting the key or the response in the error", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SECRET_KEY", "sb_secret_test");
    rpc.mockResolvedValueOnce({ data: null, error: { code: "PGRST202", message: "secret detail" } });
    const error = await getPublicConfig().catch((e: Error) => e);
    expect(String(error)).toContain("PGRST202");
    expect(String(error)).not.toMatch(/sb_secret_test|secret detail/);
  });
});
