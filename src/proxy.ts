// The first check for the admin, and nothing else (CLAUDE.md §0: the matcher is /admin only, so
// public requests never pass through here). It refreshes the Supabase session cookie, sends a
// request without a session to the sign-in page, ends a session idle for more than an hour
// (docs/06-SECURITY.md → "Staff access"), and marks every admin answer private.
// requireStaff() checks again in every page and action.
import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

import { IDLE_MAX_MS, SEEN_COOKIE } from "@/lib/admin/guard-constants";
import { SESSION_COOKIE_OPTIONS } from "@/lib/supabase/cookie-options";

/** Reachable without a session: signing in, asking for a reset link, following an emailed link. */
const OPEN = ["/admin/login", "/admin/forgot", "/admin/auth/confirm"];

const isOpen = (path: string) => OPEN.some((p) => path === p || path.startsWith(`${p}/`));

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const path = request.nextUrl.pathname;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  const toLogin = (reason?: string) => {
    const target = new URL("/admin/login", request.url);
    if (reason) target.searchParams.set("reason", reason);
    const r = NextResponse.redirect(target);
    for (const c of response.cookies.getAll()) r.cookies.set(c);
    r.headers.set("Cache-Control", "private, no-store");
    return r;
  };

  if (!url || !key) return isOpen(path) ? response : toLogin();

  const supabase = createServerClient(url, key, {
    cookieOptions: SESSION_COOKIE_OPTIONS,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) {
    if (isOpen(path)) return response;
    return toLogin();
  }

  const seen = Number(request.cookies.get(SEEN_COOKIE)?.value);
  if (!isOpen(path) && Number.isFinite(seen) && seen > 0 && Date.now() - seen > IDLE_MAX_MS) {
    await supabase.auth.signOut();
    response.cookies.delete(SEEN_COOKIE);
    return toLogin("expired");
  }

  response.cookies.set(SEEN_COOKIE, String(Date.now()), { ...SESSION_COOKIE_OPTIONS, path: "/admin" });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/admin/:path*"] };
