// The admin's access rules: the role table of docs/01-PROJECT.md → "Roles", and requireStaff's
// decision (docs/06-SECURITY.md → "Staff access"): session, active member, aal2 while MFA is
// required, 8 hours since sign-in.
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ sessionClient: vi.fn() }));

const { decide, signedInAt } = await import("@/lib/admin/guard");
const { IDLE_MAX_MS, SESSION_MAX_MS } = await import("@/lib/admin/guard-constants");
const { can, PERMISSIONS } = await import("@/lib/admin/permissions");

describe("the role table", () => {
  it("matches docs/01 → Roles", () => {
    const table = Object.fromEntries(Object.entries(PERMISSIONS).map(([k, v]) => [k, [...v].sort()]));
    expect(table).toEqual({
      view: ["admin", "examiner", "super_admin"],
      contact: ["admin", "super_admin"],
      results: ["admin", "examiner", "super_admin"],
      manage: ["admin", "super_admin"],
      settings: ["admin", "super_admin"],
      email_log: ["admin", "super_admin"],
      export: ["super_admin"],
      delete: ["super_admin"],
      cancel_admitted: ["super_admin"],
      users: ["super_admin"],
      audit: ["super_admin"],
    });
  });

  it("keeps the examiner to viewing and results", () => {
    const allowed = Object.keys(PERMISSIONS).filter((p) => can("examiner", p as keyof typeof PERMISSIONS));
    expect(allowed).toEqual(["view", "results"]);
  });
});

describe("requireStaff's decision", () => {
  const now = Date.UTC(2026, 11, 14, 12);
  const at = (msAgo: number) => [{ method: "password", timestamp: Math.floor((now - msAgo) / 1000) }];
  const claims = (aal: string, msAgo = 60_000) => ({ sub: "u", aal, amr: at(msAgo) });
  const member = { role: "admin" as const, is_active: true, full_name: "x", mfa_required: true };

  it("sends a visitor without a session to the sign-in page", () => {
    expect(decide(null, null, now)).toEqual({ ok: false, to: "login" });
  });

  it("refuses a signed-in person who is not an active staff member", () => {
    expect(decide(claims("aal2"), null, now)).toEqual({ ok: false, to: "no-access" });
    expect(decide(claims("aal2"), { ...member, is_active: false }, now)).toEqual({ ok: false, to: "no-access" });
  });

  it("asks for the authenticator while MFA is required, and not when it is off", () => {
    expect(decide(claims("aal1"), member, now)).toEqual({ ok: false, to: "mfa" });
    expect(decide(claims("aal2"), member, now)).toEqual({ ok: true });
    expect(decide(claims("aal1"), { ...member, mfa_required: false }, now)).toEqual({ ok: true });
  });

  it("ends a session 8 hours after sign-in, whatever was done since", () => {
    expect(SESSION_MAX_MS).toBe(8 * 3600_000);
    expect(IDLE_MAX_MS).toBe(3600_000);
    expect(decide(claims("aal2", SESSION_MAX_MS - 60_000), member, now)).toEqual({ ok: true });
    expect(decide(claims("aal2", SESSION_MAX_MS + 60_000), member, now)).toEqual({ ok: false, to: "expired" });
  });

  it("counts from the first sign-in method, not the later authenticator code", () => {
    const c = { sub: "u", aal: "aal2", amr: [{ method: "totp", timestamp: now / 1000 }, ...at(SESSION_MAX_MS + 1000)] };
    expect(signedInAt(c)).toBe(Math.floor((now - SESSION_MAX_MS - 1000) / 1000) * 1000);
    expect(decide(c, member, now)).toEqual({ ok: false, to: "expired" });
  });
});
