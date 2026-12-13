// The placeholders the server fills in each piece of content text (docs/03-CONTENT.md).
//
// This is the contract between content/ and the code. `npm run content:check` lists every
// `{placeholder}` in content/ that is not supplied here for its place. The code that fills a
// template (the emails and WhatsApp messages in Phase 4 and 6, the home page in Phase 2)
// takes its values as `PlaceholderValues<"...">`, so it must supply exactly these names.
//
// A key is "<file>:<dotted path>"; it covers that object and everything inside it.

export const SUPPLIED_PLACEHOLDERS = {
  "messages.json:email_footer": ["phones", "status_url"],
  "messages.json:emails.registration": ["reg_no", "student_name"],
  "messages.json:emails.exam_schedule": ["reg_no", "student_name", "exam_date", "admin_note"],
  "messages.json:emails.absent_cancelled": ["reg_no", "phones"],
  "messages.json:emails.result_passed": ["reg_no", "student_name", "admission_deadline"],
  "messages.json:emails.result_failed": ["reg_no", "student_name"],
  "messages.json:emails.admission_confirmed": ["reg_no", "student_name"],
  "messages.json:emails.cancelled": ["reg_no", "phones"],
  "messages.json:whatsapp.header": ["student_name", "reg_no"],
  "messages.json:whatsapp.templates.received": [],
  "messages.json:whatsapp.templates.exam": ["exam_date", "exam_venue"],
  "messages.json:whatsapp.templates.absent": ["phones"],
  "messages.json:whatsapp.templates.passed": ["marks", "assigned_class", "admission_deadline"],
  "messages.json:whatsapp.templates.failed": ["marks"],
  "messages.json:whatsapp.templates.admitted": ["admission_no", "assigned_class"],
  "pages/apply.json:intro.session_line": ["session_label"],
  "form.json:messages.mobile.remaining": ["count"],
  "form.json:messages.too_long": ["max"],
  "form.json:messages.server.duplicate": ["phones"],
  "form.json:ui.age": ["years"],
  "admin.json:common.too_long": ["max"],
  "admin.json:nav.pending_count": ["count"],
  "admin.json:users.remove_body": ["name"],
  "admin.json:settings.number_invalid": ["max"],
  "admin.json:settings.delete_body": ["name"],
  "admin.json:settings.applications_count": ["count"],
  "pdf.json:session_line": ["session_label"],
  "pdf.json:page": ["page", "pages"],
  "pdf.json:application.pledges_line": ["date"],
  "pdf.json:result.marks_value": ["marks", "total"],
} as const satisfies Record<string, readonly string[]>;

export type PlaceholderScope = keyof typeof SUPPLIED_PLACEHOLDERS;

/** The values a piece of code must pass to fill the text of one scope. */
export type PlaceholderValues<S extends PlaceholderScope> = Record<
  (typeof SUPPLIED_PLACEHOLDERS)[S][number],
  string
>;

/** The names supplied at a place in a file: the union of every scope that contains it. */
export function suppliedAt(file: string, path: string): Set<string> {
  const supplied = new Set<string>();
  for (const [scope, names] of Object.entries(SUPPLIED_PLACEHOLDERS)) {
    const [scopeFile, scopePath] = scope.split(":") as [string, string];
    if (scopeFile !== file) continue;
    if (path === scopePath || path.startsWith(`${scopePath}.`)) {
      for (const name of names) supplied.add(name);
    }
  }
  return supplied;
}
