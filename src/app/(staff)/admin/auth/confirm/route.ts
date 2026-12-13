// The link in the invitation and password-reset emails (docs/08 → Step 17 sets the templates to
// /admin/auth/confirm?token_hash=…&type=invite|recovery). Supabase checks the one-time token and
// starts a session; the person then chooses a password.
import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

import { sessionClient } from "@/lib/supabase/server";

const TYPES: EmailOtpType[] = ["invite", "recovery"];

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type") as EmailOtpType | null;
  const fail = NextResponse.redirect(new URL("/admin/login?reason=link", request.url));
  if (!tokenHash || !type || !TYPES.includes(type)) return fail;
  const supabase = await sessionClient();
  if (!supabase) return fail;
  await supabase.auth.signOut({ scope: "local" });
  const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
  if (error) return fail;
  const r = NextResponse.redirect(new URL("/admin/set-password", request.url));
  r.headers.set("Cache-Control", "private, no-store");
  r.headers.set("Referrer-Policy", "no-referrer");
  return r;
}
