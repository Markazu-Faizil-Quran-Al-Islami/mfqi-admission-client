// Writes the two PDFs and the seven emails for the made-up sample application into preview/
// (git-ignored), to look at them locally. Run: npm run preview:documents
// Nothing is sent and nothing reads the database.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { buildEmail, type EmailKind } from "@/lib/mail/emails";
import { renderApplicationPdf } from "@/lib/pdf/application";
import { renderResultPdf } from "@/lib/pdf/result";

import { passedApplication, sampleApplication } from "../tests/fixtures/application";

const OUT = path.join(process.cwd(), "preview");
const phones = "০১৭৭৭-৭৫৪০১১, ০১৬১২-২২২০২৬";

async function main() {
  await mkdir(OUT, { recursive: true });
  await writeFile(path.join(OUT, "application.pdf"), await renderApplicationPdf(sampleApplication, { photo: null, phones }));
  await writeFile(path.join(OUT, "result-passed.pdf"), await renderResultPdf(passedApplication, { photo: null, phones }));
  await writeFile(
    path.join(OUT, "result-failed.pdf"),
    await renderResultPdf({ ...passedApplication, status: "failed", marks_obtained: 38, assigned_class: null, admission_deadline: null }, { photo: null, phones }),
  );
  const kinds: EmailKind[] = ["registration", "exam_schedule", "absent_cancelled", "result_passed", "result_failed", "admission_confirmed", "cancelled"];
  for (const kind of kinds) {
    const app = kind.startsWith("result") || kind === "admission_confirmed" ? { ...passedApplication, admission_no: "১২৩৪", cancel_reason: null } : { ...sampleApplication, exam_at: passedApplication.exam_at, exam_venue: passedApplication.exam_venue, cancel_reason: "একই ছাত্রের দুটি আবেদন" };
    const e = buildEmail(kind, app, { phones, note: kind === "exam_schedule" ? "পরীক্ষার দিন সকাল ৮টার মধ্যে উপস্থিত থাকুন।" : null });
    await writeFile(path.join(OUT, `email-${kind}.html`), e.html);
    await writeFile(path.join(OUT, `email-${kind}.txt`), `${e.subject}\n\n${e.text}`);
  }
  console.log(`written to ${OUT}`);
}

void main();
