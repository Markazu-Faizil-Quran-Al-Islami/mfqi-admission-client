// Digit conversion with no imports, safe for the browser bundle (the form). src/lib/bn.ts
// re-exports these, so every other caller keeps using bn.ts.
const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** Latin digits to Bengali digits. Nothing else changes, and no thousands separators are added. */
export function toBn(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

/** Bengali (and Arabic-Indic) digits to Latin digits, for what people type into the form. */
export function toEn(value: string): string {
  return value
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}
