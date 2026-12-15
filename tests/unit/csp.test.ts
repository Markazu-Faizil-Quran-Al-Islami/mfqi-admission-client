import { describe, expect, it } from "vitest";

import { contentSecurityPolicy } from "@/lib/security/csp";

// The Content Security Policy (docs/06-SECURITY.md; DECISIONS D8-1). What each page needs, and
// nothing more: the checks in the browser are in docs/review/REPORT.md, item 7.
const parse = (csp: string) =>
  Object.fromEntries(csp.split("; ").map((d) => { const [k, ...v] = d.split(" "); return [k, v]; }));

describe("the public pages' policy", () => {
  const p = parse(contentSecurityPolicy("public"));
  it("allows only this site's scripts and Cloudflare Turnstile", () => {
    expect(p["script-src"]).toEqual(["'self'", "'unsafe-inline'", "https://challenges.cloudflare.com"]);
    expect(p["default-src"]).toEqual(["'self'"]);
  });
  it("frames only Turnstile and the Google map", () => {
    expect(p["frame-src"]).toEqual(["https://challenges.cloudflare.com", "https://maps.google.com", "https://www.google.com"]);
  });
  it("sends forms only here and to WhatsApp (the contact form without JavaScript)", () => {
    expect(p["form-action"]).toEqual(["'self'", "https://wa.me", "https://api.whatsapp.com"]);
  });
  it("blocks plugins, base changes and being framed", () => {
    expect(p["object-src"]).toEqual(["'none'"]);
    expect(p["base-uri"]).toEqual(["'self'"]);
    expect(p["frame-ancestors"]).toEqual(["'none'"]);
  });
  it("never allows eval outside development", () => {
    expect(p["script-src"]).not.toContain("'unsafe-eval'");
    expect(parse(contentSecurityPolicy("public", undefined, true))["script-src"]).toContain("'unsafe-eval'");
  });
});

describe("the admin's policy", () => {
  const a = parse(contentSecurityPolicy("admin", "https://abcd.supabase.co"));
  it("shows photos from the Supabase project only (signed URLs), and frames only Turnstile", () => {
    expect(a["img-src"]).toEqual(["'self'", "data:", "blob:", "https://abcd.supabase.co"]);
    expect(a["frame-src"]).toEqual(["https://challenges.cloudflare.com"]);
    expect(a["form-action"]).toEqual(["'self'"]);
    expect(a["frame-ancestors"]).toEqual(["'none'"]);
  });
  it("names no Supabase origin when none is set", () => {
    expect(parse(contentSecurityPolicy("admin"))["img-src"]).toEqual(["'self'", "data:", "blob:"]);
  });
});
