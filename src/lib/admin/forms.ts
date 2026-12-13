// Small helpers shared by the admin's Server Actions. Server-only.
import "server-only";

import { toEn } from "@/lib/digits";

export type { FormState } from "./form-state";

export const str = (data: FormData, key: string): string => {
  const v = data.get(key);
  return typeof v === "string" ? v : "";
};

/** A 6-digit code as typed, Bengali digits and spaces allowed. */
export const codeOf = (data: FormData): string => toEn(str(data, "code")).replace(/\D/g, "");

/** Supabase's password rule as set in the dashboard (docs/08 → Step 10): at least 12 characters
 * with lower case, upper case, a digit and a symbol. Checked here first for a clear message. */
export const strongPassword = (p: string): boolean =>
  p.length >= 12 && /[a-z]/.test(p) && /[A-Z]/.test(p) && /[0-9]/.test(p) && /[^A-Za-z0-9]/.test(p) && p.length <= 72;
