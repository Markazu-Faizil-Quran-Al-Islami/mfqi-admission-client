// requireStaff (docs/04-ARCHITECTURE.md → "Staff sign-in"; docs/06-SECURITY.md → "Staff access"):
// every admin page, layout and Server Action calls it. proxy.ts is the first check, never the
// only one. In order: a valid session (getClaims), an active staff row (my_access), aal2 while
// settings.mfa_required is on, and the 8-hour limit since sign-in (Supabase ends sessions by
// itself only on a paid plan; the 1-hour idle limit is kept by proxy.ts). Then the caller checks
// can(role, permission).
import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";

import { sessionClient, type StaffClient } from "@/lib/supabase/server";

import type { Role } from "./permissions";

import { SESSION_MAX_MS } from "./guard-constants";

export type Access = { role: Role; is_active: boolean; full_name: string; mfa_required: boolean };

type Claims = { sub: string; email?: string; aal?: string; amr?: { method: string; timestamp: number }[] };

export type SignedIn = { supabase: StaffClient; claims: Claims; access: Access | null };

export type StaffContext = {
  supabase: StaffClient;
  userId: string;
  email: string;
  role: Role;
  fullName: string;
  mfaRequired: boolean;
};

/** When the person signed in (the oldest authentication method in the token), in ms. */
export function signedInAt(claims: Claims): number | null {
  const times = (claims.amr ?? []).map((a) => a.timestamp).filter((t) => Number.isFinite(t));
  return times.length ? Math.min(...times) * 1000 : null;
}

export type Verdict =
  | { ok: true }
  | { ok: false; to: "login" | "expired" | "no-access" | "mfa" };

/** The decision alone, without any I/O, so it can be tested (tests/unit/admin-guard.test.ts). */
export function decide(claims: Claims | null, access: Access | null, now = Date.now()): Verdict {
  if (!claims) return { ok: false, to: "login" };
  const at = signedInAt(claims);
  if (at !== null && now - at > SESSION_MAX_MS) return { ok: false, to: "expired" };
  if (!access || !access.is_active) return { ok: false, to: "no-access" };
  if (access.mfa_required && claims.aal !== "aal2") return { ok: false, to: "mfa" };
  return { ok: true };
}

/** The session and the member's own row, without the aal2 rule (the MFA screens use it). */
export const signedIn = cache(async (): Promise<SignedIn | null> => {
  const supabase = await sessionClient();
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) return null;
  const { data: access } = await supabase.rpc("my_access");
  return { supabase, claims: data.claims as unknown as Claims, access: (access as Access | null) ?? null };
});

/** Ends the session and goes to the sign-in page with a reason. */
export async function leave(supabase: StaffClient | null, reason?: "expired" | "no-access" | "link"): Promise<never> {
  if (supabase) await supabase.auth.signOut();
  redirect(reason ? `/admin/login?reason=${reason}` : "/admin/login");
}

export const requireStaff = cache(async (): Promise<StaffContext> => {
  const s = await signedIn();
  const verdict = decide(s?.claims ?? null, s?.access ?? null);
  if (!verdict.ok) {
    if (verdict.to === "login") redirect("/admin/login");
    if (verdict.to === "mfa") redirect("/admin/mfa");
    await leave(s?.supabase ?? null, verdict.to);
  }
  const { supabase, claims, access } = s as SignedIn & { access: Access };
  return {
    supabase,
    userId: claims.sub,
    email: claims.email ?? "",
    role: access.role,
    fullName: access.full_name,
    mfaRequired: access.mfa_required,
  };
});
