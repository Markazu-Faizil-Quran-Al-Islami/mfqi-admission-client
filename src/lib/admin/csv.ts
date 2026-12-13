// CSV export (docs/02 → "Applications list", 4; super admin only). One row per application, the
// form's own labels as headers (content/form.json), then the office's columns. UTF-8 with a BOM
// and CRLF so Excel opens Bengali correctly; a cell that a spreadsheet would read as a formula is
// prefixed with an apostrophe. Stored values (registration number, mobile, email) stay Latin;
// dates are YYYY-MM-DD in Dhaka time so they sort; choices print as their Bengali words.
// Left out on purpose: the access token, the photo's path and the office note.
import { TIME_ZONE } from "@/lib/bn";
import { admin, form, messages } from "@/lib/content";

export type CsvRow = Record<string, unknown> & {
  department?: string | null;
  class_level?: string | null;
  assigned_class?: string | null;
};

type Column = { label: string; value: (r: CsvRow) => unknown };

const dhaka = (iso: unknown, withTime = false): string => {
  if (typeof iso !== "string" || !iso) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    ...(withTime ? { hour: "2-digit", minute: "2-digit", hourCycle: "h23" as const } : {}),
  }).formatToParts(new Date(iso));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}${withTime ? ` ${get("hour")}:${get("minute")}` : ""}`;
};

const office = (column: string) => form.office_use_only.fields.find((f) => f.column === column)?.label ?? column;
const c = admin.csv;

function formColumns(): Column[] {
  const out: Column[] = [];
  for (const s of form.sections) {
    for (const f of s.fields) {
      if (!f.column || f.type === "photo" || f.type === "checkbox" || !f.label) continue;
      const col = f.column;
      out.push({
        label: f.label,
        value: (r) => {
          if (col === "department_id") return r.department;
          if (col === "class_level_id") return r.class_level;
          if (f.type === "radio") {
            const o = f.options?.find((x) => typeof x !== "string" && x.value === r[col]);
            return o && typeof o !== "string" ? o.label : r[col];
          }
          return r[col];
        },
      });
    }
  }
  return out;
}

export function csvColumns(): Column[] {
  return [
    { label: c.reg_no, value: (r) => r.reg_no },
    { label: c.created_at, value: (r) => dhaka(r.created_at) },
    { label: c.session_label, value: (r) => r.session_label },
    { label: c.status, value: (r) => messages.status_labels[r.status as keyof typeof messages.status_labels] ?? r.status },
    ...formColumns(),
    { label: c.exam_at, value: (r) => dhaka(r.exam_at, true) },
    { label: c.exam_venue, value: (r) => r.exam_venue },
    { label: office("marks_obtained"), value: (r) => r.marks_obtained },
    { label: c.total_marks, value: (r) => r.total_marks },
    { label: office("examiner_remark"), value: (r) => r.examiner_remark },
    { label: office("assigned_class_id"), value: (r) => r.assigned_class },
    { label: c.result_published_at, value: (r) => dhaka(r.result_published_at) },
    { label: c.admission_deadline, value: (r) => dhaka(r.admission_deadline) },
    { label: office("admission_no"), value: (r) => r.admission_no },
    { label: office("receipt_no"), value: (r) => r.receipt_no },
    { label: c.cancel_reason, value: (r) => r.cancel_reason },
  ];
}

/** One cell: quoted when needed; a leading =, +, -, @, tab or return cannot start a formula. */
export function csvCell(v: unknown): string {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(rows: CsvRow[]): string {
  const cols = csvColumns();
  const lines = [cols.map((x) => csvCell(x.label)).join(",")];
  for (const r of rows) lines.push(cols.map((x) => csvCell(x.value(r))).join(","));
  return `﻿${lines.join("\r\n")}\r\n`;
}
