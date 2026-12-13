"use server";

// Staff sign-in, the authenticator, sign-out, the reset request and setting a password
// (docs/04-ARCHITECTURE.md → "Staff sign-in"). Supabase Auth does the checking: the password,
// the Turnstile token (its captcha setting) and the TOTP code. Nothing about the person is
// logged on the server; sign-in, sign-out and authenticator changes go to the audit log.
import { redirect } from "next/navigation";

import { type Access, signedIn } from "@/lib/admin/guard";
import { codeOf, type FormState, str, strongPassword } from "@/lib/admin/forms";
import { admin as words } from "@/lib/content";
import { siteUrl } from "@/lib/site-url";
import { sessionClient, type StaffClient } from "@/lib/supabase/server";

const w = words;

function authMessage(error: { code?: string; status?: number }): string {
  switch (error.code) {
    case "invalid_credentials":
    case "email_not_confirmed":
    case "user_banned":
      return w.login.invalid;
    case "captcha_failed":
      return w.login.captcha;
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return w.login.rate_limit;
    default:
      return error.status === 429 ? w.login.rate_limit : w.login.failed;
  }
}

async function verifiedFactor(supabase: StaffClient): Promise<string | null> {
  const { data } = await supabase.auth.mfa.listFactors();
  return data?.all.find((f) => f.factor_type === "totp" && f.status === "verified")?.id ?? null;
}

const log = async (supabase: StaffClient, action: string) => {
  await supabase.rpc("log_event", { p_action: action });
};

/** Where a signed-in member goes next: the authenticator, or the admin. */
async function next(supabase: StaffClient, access: Access, aal: string | undefined): Promise<never> {
  if (access.mfa_required && aal !== "aal2") {
    redirect((await verifiedFactor(supabase)) ? "/admin/mfa" : "/admin/mfa/setup");
  }
  await log(supabase, "login");
  redirect("/admin");
}

export async function signIn(_prev: FormState, data: FormData): Promise<FormState> {
  const email = str(data, "email").trim().toLowerCase();
  const password = str(data, "password");
  const captchaToken = str(data, "cf-turnstile-response") || undefined;
  if (!email || !password) return { message: w.common.required };

  const supabase = await sessionClient();
  if (!supabase) return { message: w.login.failed };
  const { data: session, error } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken } });
  if (error || !session.session) return { message: authMessage(error ?? {}) };

  const { data: access } = await supabase.rpc("my_access");
  const a = access as Access | null;
  if (!a || !a.is_active) {
    await supabase.auth.signOut();
    return { message: w.login.no_access };
  }
  return next(supabase, a, "aal1");
}

export async function verifyCode(_prev: FormState, data: FormData): Promise<FormState> {
  const code = codeOf(data);
  if (code.length !== 6) return { message: w.mfa.wrong };
  const s = await signedIn();
  if (!s) redirect("/admin/login");
  const factorId = await verifiedFactor(s.supabase);
  if (!factorId) redirect("/admin/mfa/setup");
  const { error } = await s.supabase.auth.mfa.challengeAndVerify({ factorId, code });
  if (error) return { message: error.status === 429 ? w.login.rate_limit : w.mfa.wrong };
  // Sent here by setPassword (a reset link for a member who has an authenticator): back to it.
  if (str(data, "then") === "password") redirect("/admin/set-password");
  await log(s.supabase, "login");
  redirect("/admin");
}

export type Enrollment = { factorId: string; qr: string; secret: string } | { error: string };

/**
 * Starts adding an authenticator: drops unfinished ones, then asks Supabase for a new secret.
 * First set-up (aal1, no factor yet) or a replacement from My account (aal2).
 */
export async function startEnrollment(): Promise<Enrollment> {
  const s = await signedIn();
  if (!s?.access?.is_active) return { error: w.mfa_setup.failed };
  const { data: factors } = await s.supabase.auth.mfa.listFactors();
  const hasVerified = factors?.all.some((f) => f.factor_type === "totp" && f.status === "verified");
  if (hasVerified && s.claims.aal !== "aal2") return { error: w.mfa_setup.failed };
  for (const f of factors?.all ?? []) {
    if (f.factor_type === "totp" && f.status !== "verified") await s.supabase.auth.mfa.unenroll({ factorId: f.id });
  }
  const { data, error } = await s.supabase.auth.mfa.enroll({
    factorType: "totp",
    friendlyName: `MFQI ${new Date().toISOString().slice(0, 16)}`,
    issuer: "MFQI Admin",
  });
  if (error || !data) return { error: w.mfa_setup.failed };
  // auth-js puts the raw SVG after "data:image/svg+xml;utf-8,"; a "#" in it would end the address
  // early, so the SVG is encoded here.
  const svg = data.totp.qr_code.replace(/^data:image\/svg\+xml;[^,]*,/, "");
  return { factorId: data.id, qr: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, secret: data.totp.secret };
}

export async function confirmEnrollment(_prev: FormState, data: FormData): Promise<FormState> {
  const code = codeOf(data);
  const factorId = str(data, "factor_id");
  const replacing = str(data, "replace") === "1";
  if (code.length !== 6 || !factorId) return { message: w.mfa.wrong };
  const s = await signedIn();
  if (!s?.access?.is_active) redirect("/admin/login");
  const { error } = await s.supabase.auth.mfa.challengeAndVerify({ factorId, code });
  if (error) return { message: w.mfa.wrong };

  // The session is now aal2: the old authenticator can go, and the audit log takes the rows.
  const { data: factors } = await s.supabase.auth.mfa.listFactors();
  for (const f of factors?.all ?? []) {
    if (f.factor_type === "totp" && f.id !== factorId) {
      await s.supabase.auth.mfa.unenroll({ factorId: f.id });
      await log(s.supabase, "mfa_removed");
    }
  }
  await log(s.supabase, "mfa_enrolled");
  if (replacing) return { ok: true, message: w.account.authenticator_replaced };
  await log(s.supabase, "login");
  redirect("/admin");
}

export async function signOut(): Promise<void> {
  const supabase = await sessionClient();
  if (supabase) {
    await log(supabase, "logout");
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

export async function requestReset(_prev: FormState, data: FormData): Promise<FormState> {
  const email = str(data, "email").trim().toLowerCase();
  if (!email) return { message: w.common.required };
  const supabase = await sessionClient();
  if (supabase) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      captchaToken: str(data, "cf-turnstile-response") || undefined,
      redirectTo: new URL("/admin/auth/confirm", siteUrl).toString(),
    });
    if (error?.code === "captcha_failed") return { message: w.login.captcha };
    if (error?.status === 429) return { message: w.login.rate_limit };
  }
  // The same answer whether or not the address has an account.
  return { ok: true, message: w.forgot.sent };
}

export async function setPassword(_prev: FormState, data: FormData): Promise<FormState> {
  const password = str(data, "password");
  if (password !== str(data, "confirm")) return { message: w.set_password.mismatch, field: "confirm" };
  if (!strongPassword(password)) return { message: w.set_password.weak, field: "password" };
  const s = await signedIn();
  if (!s) return { message: w.set_password.link_invalid };
  const { error } = await s.supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "same_password") return { message: w.set_password.same, field: "password" };
    if (error.code === "weak_password") return { message: w.set_password.weak, field: "password" };
    // A member with an authenticator may need its code before the password can change.
    if (error.code === "insufficient_aal") redirect("/admin/mfa?then=password");
    return { message: w.common.failed };
  }
  await log(s.supabase, "password_changed");
  if (!s.access?.is_active) {
    await s.supabase.auth.signOut();
    redirect("/admin/login?reason=no-access");
  }
  return next(s.supabase, s.access, s.claims.aal);
}
