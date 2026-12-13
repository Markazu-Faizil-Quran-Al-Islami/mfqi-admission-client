// Shared drawing parts of the two PDFs (docs/03-CONTENT.md → "PDFs"; the tested starting point is
// docs/reference/pdf-bengali.ts.txt). Rules kept from the reference:
//   1. The TTF files are registered from assets/fonts by absolute path (process.cwd()).
//   2. One script per text run: Bengali "bn", Latin values (registration number, email) Helvetica,
//      Arabic "ar" with the "rtla" feature. Noto Sans Bengali carries Latin letters and digits too,
//      so an address typed with a few Latin letters prints whole in one run.
//   3. Every block is measured with heightOfString() before it is drawn, and a block that would
//      cross the bottom margin starts a new page, so a long Bengali value never overlaps.
//   4. The stream is collected into a Buffer; nothing is written to disk.
import "server-only";

import path from "node:path";

import PDFDocument from "pdfkit";

import { pdf, site } from "@/lib/content";
import { PRINT } from "@/lib/print-colors";

const FONT_DIR = path.join(process.cwd(), "assets", "fonts");

export const PAGE = { width: 595.28, height: 841.89, margin: 36 } as const;
export const CONTENT_W = PAGE.width - PAGE.margin * 2;
/** Space kept at the bottom of every page for the footer line and the page number. */
const FOOTER_H = 30;
export const BOTTOM = PAGE.height - PAGE.margin - FOOTER_H;

/** blank: an empty line to write on by hand (the office block), taller than a printed value. */
export type Cell = { label: string; value: string | null | undefined; latin?: boolean; span?: number; blank?: boolean };

export type Doc = PDFKit.PDFDocument & { y: number };

export function newDoc(title: string): { doc: Doc; done: Promise<Buffer> } {
  const doc = new PDFDocument({
    size: "A4",
    margin: PAGE.margin,
    bufferPages: true, // page numbers are written once the page count is known
    info: { Title: title, Author: site.institution.name_en },
  }) as Doc;
  doc.registerFont("bn", path.join(FONT_DIR, "NotoSansBengali-Regular.ttf"));
  doc.registerFont("bn-bold", path.join(FONT_DIR, "NotoSansBengali-Bold.ttf"));
  doc.registerFont("ar", path.join(FONT_DIR, "Amiri-Regular.ttf"));

  const chunks: Buffer[] = [];
  const done = new Promise<Buffer>((resolve, reject) => {
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });
  return { doc, done };
}

/** The header band of the paper form: Arabic name, Bengali name, address and phones. */
export function headerBand(doc: Doc, phones: string): number {
  const h = 92;
  doc.rect(0, 0, PAGE.width, h).fill(PRINT.band);
  doc.rect(0, h, PAGE.width, 3).fill(PRINT.lime);
  doc.font("ar").fontSize(20).fillColor(PRINT.lime)
    .text(site.institution.name_ar, PAGE.margin, 9, { width: CONTENT_W, align: "center", features: ["rtla"] });
  doc.font("bn-bold").fontSize(15).fillColor(PRINT.inverse)
    .text(site.institution.name_bn, PAGE.margin, 41, { width: CONTENT_W, align: "center" });
  doc.font("bn").fontSize(9).fillColor(PRINT.inverseMuted)
    .text(`${site.institution.address_bn}  |  ${pdf.phones_label} ${phones}`, PAGE.margin, 66, {
      width: CONTENT_W,
      align: "center",
    });
  return h + 18;
}

/** Title on the left, with the session line under it. */
export function title(doc: Doc, text: string, session: string, y: number): number {
  doc.font("bn-bold").fontSize(17).fillColor(PRINT.heading).text(text, PAGE.margin, y);
  doc.font("bn").fontSize(10).fillColor(PRINT.muted)
    .text(pdf.session_line.replace("{session_label}", session), PAGE.margin, y + 27);
  return y + 50;
}

/** The registration number in the accent box, with one dated label beside it. */
export function regBox(doc: Doc, regNo: string, dateLabel: string, date: string, y: number): number {
  const w = 270;
  const h = 46;
  doc.roundedRect(PAGE.margin, y, w, h, 4).fill(PRINT.lime);
  doc.font("bn").fontSize(8.5).fillColor(PRINT.band).text(pdf.reg_no_label, PAGE.margin + 12, y + 6);
  doc.font("Helvetica-Bold").fontSize(16).fillColor(PRINT.band).text(regNo, PAGE.margin + 12, y + 23);
  doc.font("bn").fontSize(8.5).fillColor(PRINT.band).text(dateLabel, PAGE.margin + 150, y + 6);
  doc.font("bn").fontSize(10.5).fillColor(PRINT.band).text(date, PAGE.margin + 150, y + 21, { width: w - 160 });
  return y + h;
}

/** The passport photo, or the empty box the paper form has. */
export function photoBox(doc: Doc, photo: Buffer | null, y: number): void {
  const w = 78;
  const h = 94;
  const x = PAGE.width - PAGE.margin - w;
  doc.rect(x, y, w, h).lineWidth(0.8).strokeColor(PRINT.border).stroke();
  if (photo) {
    try {
      doc.image(photo, x + 2, y + 2, { fit: [w - 4, h - 4], align: "center", valign: "center" });
      return;
    } catch {
      // A photo pdfkit cannot read prints as the empty box.
    }
  }
  doc.font("bn").fontSize(8).fillColor(PRINT.muted)
    .text(pdf.application.photo_box, x + 6, y + 34, { width: w - 12, align: "center" });
}

/** Starts a new page when `height` more points would cross the bottom margin. */
export function ensure(doc: Doc, y: number, height: number): number {
  if (y + height <= BOTTOM) return y;
  doc.addPage();
  return PAGE.margin;
}

export function section(doc: Doc, text: string, y: number): number {
  y = ensure(doc, y, 20 + 40); // a title never stays alone at the foot of a page
  doc.rect(PAGE.margin, y, CONTENT_W, 20).fill(PRINT.mutedBg);
  doc.rect(PAGE.margin, y, 3, 20).fill(PRINT.primary);
  doc.font("bn-bold").fontSize(10.5).fillColor(PRINT.heading).text(text, PAGE.margin + 10, y + 2.5, { width: CONTENT_W - 20 });
  return y + 26;
}

const show = (v: Cell["value"]) => (v && v.trim() !== "" ? v : pdf.empty);

function valueFont(doc: Doc, latin?: boolean) {
  return doc.font(latin ? "Helvetica" : "bn").fontSize(latin ? 10 : 10.5);
}

function cellHeight(doc: Doc, c: Cell, width: number): number {
  doc.font("bn").fontSize(8);
  const label = doc.heightOfString(c.label, { width });
  if (c.blank) return label + 30;
  valueFont(doc, c.latin);
  const value = doc.heightOfString(show(c.value), { width });
  return label + 1 + value + (c.latin ? 4 : 2) + 8;
}

/**
 * One row of label/value cells on a grid of `cols` columns; a cell may span several. The row
 * is measured first and moved to a new page whole when it does not fit.
 */
export function row(doc: Doc, y: number, cells: Cell[], cols = cells.reduce((n, c) => n + (c.span ?? 1), 0)): number {
  const gap = 16;
  const unit = (CONTENT_W - gap * (cols - 1)) / cols;
  const widths = cells.map((c) => unit * (c.span ?? 1) + gap * ((c.span ?? 1) - 1));
  const height = Math.max(...cells.map((c, i) => cellHeight(doc, c, widths[i])));
  y = ensure(doc, y, height);
  let x = PAGE.margin;
  cells.forEach((c, i) => {
    const w = widths[i];
    doc.font("bn").fontSize(8).fillColor(PRINT.muted).text(c.label, x, y, { width: w });
    const top = doc.y + 1;
    if (!c.blank) valueFont(doc, c.latin).fillColor(PRINT.body).text(show(c.value), x, top + (c.latin ? 2 : 0), { width: w });
    const bottom = y + height - 7;
    doc.moveTo(x, bottom).lineTo(x + w, bottom).lineWidth(0.5).strokeColor(PRINT.border).stroke();
    x += w + gap;
  });
  return y + height;
}

/** A paragraph in the body text. */
export function paragraph(doc: Doc, text: string, y: number, opts: { size?: number; color?: string; bold?: boolean } = {}): number {
  doc.font(opts.bold ? "bn-bold" : "bn").fontSize(opts.size ?? 10);
  const h = doc.heightOfString(text, { width: CONTENT_W });
  y = ensure(doc, y, h);
  doc.fillColor(opts.color ?? PRINT.body).text(text, PAGE.margin, y, { width: CONTENT_W });
  return y + h + 6;
}

/** Signature lines side by side, with their labels under the line. */
export function signatures(doc: Doc, labels: readonly string[], y: number): number {
  y = ensure(doc, y + 30, 30);
  const gap = 48;
  const w = (CONTENT_W - gap * (labels.length - 1)) / labels.length;
  labels.forEach((label, i) => {
    const x = PAGE.margin + i * (w + gap);
    doc.moveTo(x, y).lineTo(x + w, y).lineWidth(0.7).strokeColor(PRINT.muted).stroke();
    doc.font("bn").fontSize(9).fillColor(PRINT.muted).text(label, x, y + 4, { width: w, align: "center" });
  });
  return y + 26;
}

/** The footer line and "পৃষ্ঠা ১/২" on every page, written once all pages exist. */
export function finish(doc: Doc, footer: string, toBn: (n: number) => string): void {
  const range = doc.bufferedPageRange();
  for (let i = 0; i < range.count; i++) {
    doc.switchToPage(range.start + i);
    const y = PAGE.height - PAGE.margin - 14;
    doc.moveTo(PAGE.margin, y - 8).lineTo(PAGE.width - PAGE.margin, y - 8).lineWidth(0.5).strokeColor(PRINT.border).stroke();
    doc.font("bn").fontSize(8.5).fillColor(PRINT.muted)
      .text(footer, PAGE.margin, y, { width: CONTENT_W - 70, lineBreak: false });
    if (range.count > 1) {
      const page = pdf.page.replace("{page}", toBn(i + 1)).replace("{pages}", toBn(range.count));
      doc.text(page, PAGE.width - PAGE.margin - 70, y, { width: 70, align: "right", lineBreak: false });
    }
  }
  doc.end();
}
