// ভর্তি পরীক্ষার ফলাফল পত্র (docs/03-CONTENT.md → "PDFs", 2): the header, the student's details,
// the result (উত্তীর্ণ / অনুত্তীর্ণ), marks and total, the assigned class, the examiner's remark,
// for a pass the last date to enrol and what to bring, and signature lines for the examiner and
// the muhtamim. What to bring is the old site's list of documents for admission
// (content/home/bn.json → admission.documents), after the result sheet itself.
import "server-only";

import { bnDates, departmentLine, type ApplicationRecord } from "@/lib/application-data";
import { toBn } from "@/lib/bn";
import { home, messages, pdf } from "@/lib/content";
import { PRINT } from "@/lib/print-colors";

import { ensure, finish, headerBand, newDoc, PAGE, paragraph, photoBox, regBox, row, section, signatures, title } from "./kit";

export function renderResultPdf(a: ApplicationRecord, opts: { photo: Buffer | null; phones: string }): Promise<Buffer> {
  const r = pdf.result;
  const { doc, done } = newDoc(`${r.title} ${a.reg_no}`);
  const dates = bnDates(a);
  const passed = a.status === "passed" || a.status === "admitted";

  let y = headerBand(doc, opts.phones);
  photoBox(doc, opts.photo, y);
  y = title(doc, r.title, a.session_label, y);
  y = regBox(doc, a.reg_no, r.published_on, dates.published ?? pdf.empty, y) + 16;

  y = section(doc, r.details_title, y);
  y = row(doc, y, [
    { label: r.labels.student_name, value: a.student_name },
    { label: r.labels.father_name, value: a.father_name },
  ]);
  y = row(doc, y, [
    { label: r.labels.department, value: departmentLine(a) },
    { label: r.labels.exam_at, value: dates.exam_at },
  ]);

  y = section(doc, r.result_title, y + 4);
  // The result in a badge: the word, never the color alone (DESIGN.md, status badges).
  const word = passed ? messages.status_labels.passed : messages.status_labels.failed;
  y = ensure(doc, y, 40);
  doc.font("bn-bold").fontSize(15);
  const badgeW = doc.widthOfString(word) + 32;
  doc.roundedRect(PAGE.margin, y, badgeW, 32, 4).fill(passed ? PRINT.successBg : PRINT.errorBg);
  doc.rect(PAGE.margin, y, 3, 32).fill(passed ? PRINT.success : PRINT.error);
  doc.fillColor(passed ? PRINT.success : PRINT.error).text(word, PAGE.margin + 16, y + 5, { width: badgeW - 20 });
  y += 44;

  const marks =
    a.marks_obtained === null
      ? null
      : r.marks_value.replace("{marks}", toBn(a.marks_obtained)).replace("{total}", toBn(a.total_marks ?? 100));
  y = row(doc, y, passed
    ? [
        { label: r.labels.marks, value: marks },
        { label: r.labels.assigned_class, value: a.assigned_class },
        { label: r.labels.deadline, value: dates.deadline },
      ]
    : [{ label: r.labels.marks, value: marks }, { label: r.labels.result, value: word }], 3);
  if (a.examiner_remark) y = row(doc, y, [{ label: r.labels.remark, value: a.examiner_remark }]);

  if (passed) {
    y = section(doc, r.bring_title, y + 6);
    const items = [r.bring_this, ...home.bn.admission.documents.items];
    for (const [i, item] of items.entries()) {
      y = paragraph(doc, `${toBn(i + 1)}. ${item}`, y, { size: 10 });
    }
    y = paragraph(doc, r.footer_passed, y + 4, { size: 10, bold: true, color: PRINT.heading });
  }

  signatures(doc, r.signatures, y + 20);
  finish(doc, site_footer(), toBn);
  return done;
}

/** The result sheet's footer repeats the madrasa's name: there is no instruction to print. */
function site_footer(): string {
  return messages.signature.replace(/^—\s*/, "");
}
