// The server's half of the WhatsApp button: the words from content/messages.json and one
// application's values formatted in Bengali (src/lib/whatsapp.ts builds the link).
import "server-only";

import { formatDate, formatExamDate, toBn } from "@/lib/bn";
import { messages, pdf } from "@/lib/content";
import type { WhatsAppTemplate, WhatsAppVars, WhatsAppWords } from "@/lib/whatsapp";

export function whatsappWords(): WhatsAppWords {
  return {
    header: messages.whatsapp.header,
    templates: Object.entries(messages.whatsapp.templates).map(([key, t]) => ({
      key: key as WhatsAppTemplate,
      label: t.label,
      text: t.text,
      default_for: [...t.default_for],
    })),
    empty: pdf.empty,
  };
}

type Subject = {
  student_name: string;
  reg_no: string;
  exam_at: string | null;
  exam_venue: string | null;
  marks_obtained: number | string | null;
  total_marks: number | string | null;
  assigned_class: string | null;
  admission_deadline: string | null;
  admission_no: string | null;
};

const num = (v: number | string) => toBn(String(Number(v)));

export function whatsappVars(a: Subject): WhatsAppVars {
  return {
    student_name: a.student_name,
    reg_no: a.reg_no,
    exam_date: a.exam_at ? formatExamDate(a.exam_at) : null,
    exam_venue: a.exam_venue,
    marks:
      a.marks_obtained === null
        ? null
        : pdf.result.marks_value.replace("{marks}", num(a.marks_obtained)).replace("{total}", num(a.total_marks ?? 100)),
    assigned_class: a.assigned_class,
    admission_deadline: a.admission_deadline ? formatDate(a.admission_deadline) : null,
    admission_no: a.admission_no,
  };
}
