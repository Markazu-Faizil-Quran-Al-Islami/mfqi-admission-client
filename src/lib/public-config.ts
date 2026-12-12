// The only database read on a public page (docs/00-PERFORMANCE.md §1): is registration open,
// the closed message, the contact phones, the session label, and the active departments with
// their classes. Cached at build time for good ("max") under the tag "public-config"; every
// admin action that changes one of these calls updateTag("public-config"). The submit action
// never trusts this cache: submit_application() checks registration_open in the database.
import "server-only";

import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";

import { applyPage, sampleDepartments, site } from "@/lib/content";
import type { Database } from "@/lib/supabase/database.types";

const named = z.object({ id: z.string(), name: z.string() });

/** What public.public_config() returns (supabase/migrations, 5.2). */
export const publicConfigSchema = z.object({
  registration_open: z.boolean(),
  closed_message: z.string(),
  contact_phones: z.array(z.string()),
  session_label: z.string().nullable(),
  departments: z.array(named.extend({ classes: z.array(named) })),
});
export type PublicConfig = z.infer<typeof publicConfigSchema>;

/**
 * Without a database (local work, or a preview without the Supabase variables): registration is
 * closed, with the content's own closed words, the madrasa's phones from content/site.json, no
 * session label, and the sample departments, which are never shown as the madrasa's real list
 * while registration is closed.
 */
export function fallbackPublicConfig(): PublicConfig {
  return {
    registration_open: false,
    closed_message: applyPage.registration.closed,
    contact_phones: [...site.institution.phones],
    session_label: null,
    departments: sampleDepartments.departments.map((d, i) => ({
      id: `sample-${i}`,
      name: d.name,
      classes: d.classes.map((name, j) => ({ id: `sample-${i}-${j}`, name })),
    })),
  };
}

export async function getPublicConfig(): Promise<PublicConfig> {
  "use cache";
  cacheLife("max");
  cacheTag("public-config");

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) return fallbackPublicConfig();

  const supabase = createClient<Database>(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data, error } = await supabase.rpc("public_config");
  // Only the error code: never the key, never the response.
  if (error) throw new Error(`public_config() failed (${error.code || "no code"})`);
  return publicConfigSchema.parse(data);
}
