// Splits a line of contact text, as the old site writes it, into plain text and links: each
// phone number becomes a tel: link and each email address a mailto: link. The words are not
// changed; only the href is built, with Latin digits and the country code (docs/03-CONTENT.md:
// numbers are shown in the page's digits, stored and dialled in Latin ones).

export type ContactRun =
  | { text: string }
  | { text: string; href: string; kind: "phone" | "email" };

/** A Bangladeshi mobile number as the old site writes it: 01XXX-XXXXXX, in any digits. */
const PHONE = /[0০٠][1১١][0-9০-৯٠-٩]{3}-[0-9০-৯٠-٩]{6}/u;
const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/u;
const ANY = new RegExp(`${PHONE.source}|${EMAIL.source}`, "gu");

/** Bengali (০–৯) and Arabic-Indic (٠–٩) digits to Latin; other characters unchanged. */
export function latinDigits(text: string): string {
  return text.replace(/[০-৯٠-٩]/gu, (d) => {
    const code = d.charCodeAt(0);
    return String(code >= 0x09e6 ? code - 0x09e6 : code - 0x0660);
  });
}

export function contactRuns(line: string): ContactRun[] {
  const runs: ContactRun[] = [];
  let last = 0;
  for (const match of line.matchAll(ANY)) {
    const start = match.index;
    if (start > last) runs.push({ text: line.slice(last, start) });
    const text = match[0];
    runs.push(
      EMAIL.test(text)
        ? { text, href: `mailto:${text}`, kind: "email" }
        : { text, href: `tel:+88${latinDigits(text).replace(/-/g, "")}`, kind: "phone" },
    );
    last = start + text.length;
  }
  if (last < line.length) runs.push({ text: line.slice(last) });
  return runs;
}
