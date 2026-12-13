// ভর্তি আবেদনপত্র (docs/03-CONTENT.md → "PDFs", 1): the header band of the paper form, the title,
// the registration number in the accent box, the photo, every answer in the form's sections, the
// line that both pledges were accepted online, signature lines for the student and the guardian,
// and the empty "অফিস কর্তৃক পূরণীয়" block. The labels are the form's own (content/form.json).
import "server-only";

import { bnDates, showPhone, type ApplicationRecord } from "@/lib/application-data";
import { toBn } from "@/lib/bn";
import { form, pdf } from "@/lib/content";
import { PRINT } from "@/lib/print-colors";

import { type Cell, ensure, finish, headerBand, newDoc, paragraph, photoBox, regBox, row, section, signatures, title } from "./kit";

export type FormFieldDef = (typeof form.sections)[number]["fields"][number];
type Field = FormFieldDef;

/** How many cells sit side by side in each section, and which cells take two places. */
const GRID: Record<string, { cols: number; wide?: string[] }> = {
  type: { cols: 4 },
  student: { cols: 2 },
  guardian: { cols: 3, wide: ["email"] },
  permanent_address: { cols: 3, wide: ["perm_address"] },
  present_address: { cols: 3, wide: ["pres_address"] },
  education: { cols: 2 },
};

/** One answer as people read it (also the admin's profile page). */
export function answerOf(f: Field, a: ApplicationRecord, dates: ReturnType<typeof bnDates>): Cell["value"] {
  const col = f.column as keyof ApplicationRecord;
  if (f.type === "radio") {
    const option = f.options?.find((o) => typeof o !== "string" && o.value === a[col]);
    return option && typeof option !== "string" ? option.label : null;
  }
  switch (f.column) {
    case "department_id":
      return a.department;
    case "class_level_id":
      return a.class_level;
    case "date_of_birth":
      return dates.date_of_birth;
    case "birth_reg_no":
      return a.birth_reg_no ? toBn(a.birth_reg_no) : null;
    case "guardian_mobile":
    case "whatsapp":
      return a[col] ? showPhone(String(a[col])) : null;
    default: {
      const v = a[col];
      return v === null || v === undefined ? null : String(v);
    }
  }
}

export function renderApplicationPdf(a: ApplicationRecord, opts: { photo: Buffer | null; phones: string }): Promise<Buffer> {
  const { doc, done } = newDoc(`${pdf.application.title} ${a.reg_no}`);
  const dates = bnDates(a);

  let y = headerBand(doc, opts.phones);
  photoBox(doc, opts.photo, y);
  y = title(doc, pdf.application.title, a.session_label, y);
  y = regBox(doc, a.reg_no, pdf.application.applied_on, dates.applied_on, y) + 16;

  for (const s of form.sections) {
    const grid = GRID[s.id];
    if (!grid) continue; // the pledges: one line below, not their checkboxes
    const cells: Cell[] = s.fields
      .filter((f) => f.type !== "photo")
      .map((f) => ({
        label: f.label ?? "",
        value: answerOf(f, a, dates),
        latin: f.type === "email",
        span: grid.wide?.includes(f.column) ? 2 : 1,
      }));
    y = section(doc, s.title, y);
    // Fill the grid row by row; a wide cell that does not fit on the row starts the next one.
    let line: Cell[] = [];
    let used = 0;
    for (const c of cells) {
      if (used + (c.span ?? 1) > grid.cols) {
        y = row(doc, y, line, grid.cols);
        line = [];
        used = 0;
      }
      line.push(c);
      used += c.span ?? 1;
    }
    if (line.length) y = row(doc, y, line, grid.cols);
    y += 4;
  }

  y = paragraph(doc, pdf.application.pledges_line.replace("{date}", dates.pledge), y + 2, { size: 9.5, color: PRINT.success });
  y = signatures(doc, pdf.application.signatures, y);

  // অফিস কর্তৃক পূরণীয়: printed empty for the office to fill in by hand.
  y = section(doc, pdf.application.office_title, ensure(doc, y + 14, 120));
  const office = form.office_use_only.fields.map((f) => ({ label: f.label, value: null, blank: true }));
  for (let i = 0; i < office.length; i += 3) y = row(doc, y + 6, office.slice(i, i + 3), 3);

  finish(doc, pdf.application.footer, toBn);
  return done;
}
