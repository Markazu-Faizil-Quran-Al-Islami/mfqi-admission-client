// The server's Supabase client with the secret key (docs/04-ARCHITECTURE.md → "Two Supabase
// clients"). It can call only the functions granted to service_role and use Storage; it never
// reads or changes an application directly. Never log the key or a response body.
import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "./database.types";

/** null when the project is not configured here (local work, Preview): the form is then closed. */
export function secretClient(): SupabaseClient<Database> | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) return null;
  return createClient<Database>(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
