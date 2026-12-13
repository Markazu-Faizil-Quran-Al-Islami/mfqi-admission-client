// The admin's Supabase client: the publishable key plus the staff member's own session from
// cookies (docs/04-ARCHITECTURE.md → "Two Supabase clients"). Everything it reads or changes
// passes RLS as that person. Server-only; the session cookies are httpOnly.
import "server-only";

import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { io } from "next/cache";
import { cookies } from "next/headers";

import { SESSION_COOKIE_OPTIONS } from "./cookie-options";
import type { Database } from "./database.types";


export type StaffClient = SupabaseClient<Database>;

/** null when the project is not configured here (CI, a first local run). */
export async function sessionClient(): Promise<StaffClient | null> {
  // Cookies first, even when the project is not configured: the admin is always rendered per
  // request, never prerendered.
  const store = await cookies();
  // supabase-js reads the clock (the session's expiry) as the client starts; without this, every
  // admin render logs "encountered the unstable value Date.now() while prerendering" (Next 16.3+).
  await io();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createServerClient<Database>(url, key, {
    cookieOptions: SESSION_COOKIE_OPTIONS,
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          // A Server Component cannot set cookies; proxy.ts refreshes the session instead.
        }
      },
    },
  });
}
