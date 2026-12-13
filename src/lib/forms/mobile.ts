// The mobile field of the madrasa's present online form (docs/handoff/registration-form-2027.md),
// used for the guardian's mobile, its confirmation and WhatsApp. No content import: the words come
// in as an argument, so this file can run in the browser without pulling in content/.
import { toBn, toEn } from "@/lib/digits";

export type MobileWords = {
  empty: string;
  prefix: string;
  /** "আরও {count}টি সংখ্যা বাকি" */
  remaining: string;
  operator: string;
  mismatch: string;
};

/** The number as the visitor types it: Latin digits only, a leading 88 cut, at most 11 digits. */
export function typeMobile(input: string): string {
  let digits = toEn(input).replace(/[^0-9]/g, "");
  if (digits.startsWith("88")) digits = digits.slice(2);
  return digits.slice(0, 11);
}

/** The counter beside the field: the digits typed out of 11, in Bengali (০/১১). */
export function mobileCounter(value: string): string {
  return `${toBn(typeMobile(value).length)}/${toBn(11)}`;
}

/** The message for a mobile number, or null when it is a valid 01XXXXXXXXX number. */
export function mobileError(value: string, w: MobileWords): string | null {
  const v = typeMobile(value);
  if (v.length === 0) return w.empty;
  if (v[0] !== "0" || (v.length >= 2 && v[1] !== "1")) return w.prefix;
  if (v.length >= 3 && !/[3-9]/.test(v[2])) return w.operator;
  if (v.length < 11) return w.remaining.replace("{count}", toBn(11 - v.length));
  return null;
}
