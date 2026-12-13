// The one email layout (docs/03-CONTENT.md → "Emails"): inline styles only, because email clients
// ignore stylesheets. The dark band with the Arabic and Bengali names, a white body, a table of
// label/value rows, a notice box, one button, and the footer with the phones and the status link.
// Colors are DESIGN.md's light values (src/lib/print-colors.ts). Every word arrives from
// content/messages.json, already filled in; this file escapes it.
import { site } from "@/lib/content";
import { PRINT } from "@/lib/print-colors";

export type EmailParts = {
  greeting: string;
  heading: string;
  body: string;
  rows: { label: string; value: string }[];
  notice?: string;
  note?: string;
  after?: string;
  button?: { label: string; url: string };
  signature: string;
  footer: string;
};

const ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ESC[c]);

const FONT = "'Anek Bangla','Noto Sans Bengali','Nirmala UI',Vrinda,Arial,sans-serif";
const FONT_AR = "Amiri,'Noto Naskh Arabic','Traditional Arabic',serif";

/** URLs in the footer become links; everything else is escaped text. */
function linkify(text: string): string {
  return text
    .split(/(https?:\/\/[^\s<>"']+[^\s<>"'.,;:!?)])/)
    .map((part, i) =>
      i % 2 === 1
        ? `<a href="${escapeHtml(part)}" style="color:${PRINT.primary};text-decoration:underline;">${escapeHtml(part)}</a>`
        : escapeHtml(part),
    )
    .join("");
}

const p = (text: string, style = "") =>
  `<p style="margin:0 0 16px;font-family:${FONT};font-size:16px;line-height:1.6;color:${PRINT.body};${style}">${escapeHtml(text)}</p>`;

export function renderHtml(e: EmailParts, subject: string): string {
  const rows = e.rows.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 20px;border:1px solid ${PRINT.border};border-radius:8px;">
${e.rows
  .map(
    (r, i) => `<tr>
<td style="padding:10px 14px;font-family:${FONT};font-size:14px;line-height:1.5;color:${PRINT.muted};width:40%;vertical-align:top;${i ? `border-top:1px solid ${PRINT.border};` : ""}">${escapeHtml(r.label)}</td>
<td style="padding:10px 14px;font-family:${FONT};font-size:15px;line-height:1.5;color:${PRINT.heading};font-weight:600;vertical-align:top;${i ? `border-top:1px solid ${PRINT.border};` : ""}">${escapeHtml(r.value)}</td>
</tr>`,
  )
  .join("\n")}
</table>`
    : "";

  const box = (text: string) =>
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;"><tr><td style="padding:14px 16px;background:${PRINT.mutedBg};border-left:4px solid ${PRINT.primary};border-radius:6px;font-family:${FONT};font-size:15px;line-height:1.6;color:${PRINT.body};">${escapeHtml(text)}</td></tr></table>`;

  const button = e.button
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 24px;"><tr><td style="background:${PRINT.action};border-radius:8px;">
<a href="${escapeHtml(e.button.url)}" style="display:inline-block;padding:14px 24px;font-family:${FONT};font-size:16px;font-weight:600;line-height:20px;color:${PRINT.onAction};text-decoration:none;">${escapeHtml(e.button.label)}</a>
</td></tr></table>`
    : "";

  return `<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background:${PRINT.page};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PRINT.page};">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:${PRINT.surface};border-radius:12px;overflow:hidden;border:1px solid ${PRINT.border};">
<tr><td style="background:${PRINT.band};padding:22px 24px 18px;text-align:center;border-bottom:4px solid ${PRINT.lime};">
<div dir="rtl" lang="ar" style="font-family:${FONT_AR};font-size:24px;line-height:1.5;color:${PRINT.lime};">${escapeHtml(site.institution.name_ar)}</div>
<div style="font-family:${FONT};font-size:18px;font-weight:700;line-height:1.4;color:${PRINT.inverse};margin-top:4px;">${escapeHtml(site.institution.name_bn)}</div>
<div style="font-family:${FONT};font-size:13px;line-height:1.5;color:${PRINT.inverseMuted};margin-top:4px;">${escapeHtml(site.institution.address_bn)}</div>
</td></tr>
<tr><td style="padding:28px 24px 8px;">
${p(e.greeting, `color:${PRINT.muted};`)}
<h1 style="margin:0 0 16px;font-family:${FONT};font-size:22px;line-height:1.35;font-weight:700;color:${PRINT.heading};">${escapeHtml(e.heading)}</h1>
${p(e.body)}
${rows}
${e.notice ? box(e.notice) : ""}
${e.note ? box(e.note) : ""}
${e.after ? p(e.after) : ""}
${button}
${p(e.signature, `font-weight:600;color:${PRINT.heading};`)}
</td></tr>
<tr><td style="padding:16px 24px 22px;border-top:1px solid ${PRINT.border};background:${PRINT.page};font-family:${FONT};font-size:13px;line-height:1.6;color:${PRINT.muted};">${linkify(e.footer)}</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

export function renderText(e: EmailParts): string {
  return [
    e.greeting,
    "",
    e.heading,
    "",
    e.body,
    "",
    ...e.rows.map((r) => `${r.label}: ${r.value}`),
    e.rows.length ? "" : null,
    e.notice ?? null,
    e.note ?? null,
    e.after ?? null,
    e.button ? `${e.button.label}: ${e.button.url}` : null,
    "",
    e.signature,
    "",
    "—",
    e.footer,
  ]
    .filter((l): l is string => l !== null)
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");
}
