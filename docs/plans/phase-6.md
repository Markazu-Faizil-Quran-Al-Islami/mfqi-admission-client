# Phase 6 plan: applications, one application, bulk exam scheduling, email log

Written for the overnight queue (owner away). Checked against CLAUDE.md, DESIGN.md, docs/00 §2, docs/01 (Roles), docs/02 (Applications list, One application, Other admin screens), docs/04 (Bulk exam scheduling, WhatsApp), docs/05 and docs/06 before building. Questions that would go to the owner are in `docs/review/DECISIONS.md` (D4-x).

## Scope

In: the applications list, one application's page with its history, bulk exam scheduling (email in batches of 10 with a progress bar), the WhatsApp button, the office note, cancel, restore, delete, CSV export, the email log with "আবার পাঠান", and a script that seeds 200 sample applications into the local stand-in only.

Not in (Phase 7): mark absent, save result, publish results, confirm enrolment, the exam-day screen, the dashboard's charts, the audit log screen, the result sheet's staff exception (D2-5). The list's bulk bar and the next-action panel get those buttons in Phase 7.

## Database: one new migration `20261215090000_applications_admin.sql`

The stand-in emulates PostgREST without joins or `or=` filters, and the list needs both (department and class names, a search across four columns). Functions answer the same on the real project and on the stand-in, and keep the query in one tested place.

| Function | Security | Who | What |
|---|---|---|---|
| `private.application_matches(a, p jsonb)` | invoker, SQL | (inside the two below) | The list's filter: `status`, `q` (registration number, student name, guardian mobile, email), `department`, `class`, `type`, `residency`, `from`, `to` (applied, Asia/Dhaka dates), `exam_date`, `published`, `ids` |
| `public.admin_applications(p jsonb)` | invoker (RLS decides) | staff | One page (25/50/100) newest first, the total, and the count per status tab under the same filters |
| `public.admin_application_rows(p jsonb)` | invoker | staff | Full rows with the department, class and assigned class names and the examiner's name, by `ids` or by the filter, at most 5000: the profile page, the emails, the CSV |
| `public.admin_application_ids(p jsonb)` | invoker | staff | The ids matching the filter (at most 5000), for "select all N matching" |
| `public.application_history(p_id uuid)` | definer | managers | This application's audit rows (without `view_application` and `email_sent`, which the email rows show) and its email rows, newest first, with who |
| `public.admin_email_log(p jsonb)` | invoker | managers (RLS on email_log) | The email log page by kind and status, with the registration number and the sender's name |

Each: `execute` revoked from everyone, granted to `authenticated` on purpose. No anon right, no new table, no change to an applied migration. Database tests: filters, paging, tab counts, RLS (aal1, non-staff, examiner), the history refused to an examiner, grants.

## Server

- `src/lib/admin/applications.ts`: the filter from the URL (validated, Bengali digits accepted), the loaders, the photo signed URLs (60 s, secret key, docs/06), the WhatsApp link (`lib/whatsapp.ts`), which emails fit which status, the CSV builder (BOM, formula-safe, headers from the form's own labels).
- `src/actions/admin/applications.ts`: `scheduleExam(ids ≤ 10, date, time, venue, note)` (contact; eligible rows pending or scheduled; the update runs as the member so the trigger checks and logs; the PDF and the email 4 at a time; `exam_notified_at` on success; `email_sent` in the audit log; returns sent, failed, skipped, failed ids); `idsMatching(filter)`; `sendEmailAgain(id, kind)` (contact); `saveNote` (contact); `cancelApplication(id, reason)` (manage; cancel_admitted for an admitted one; sends the cancellation email); `restoreApplication` (manage); `deleteApplication(id, typed reg no)` (delete; then the photo); `exportCsv(filter | ids)` (export; logged with the count); `logWhatsApp(id, template)`, `logPdf(id, kind)`.
- Every action: `staffFor(permission)`, input checked, errors as Bengali messages, nothing about an applicant in the server log.

## Screens (content in `content/admin.json` → `applications`, `application`, `emails`)

1. `/admin/applications`: status tabs with counts (links); a GET form for search and filters (no JavaScript needed; filters live in the URL); the table at md and up, cards below; photo thumbnail or initials; status badge; row actions ইমেইল, মেসেজ (WhatsApp with the template menu) and details, for roles that may contact; checkbox per row, "select all on this page", "select all N matching"; a sticky bar with the count, "পরীক্ষার তারিখ দিয়ে ইমেইল পাঠান" and "CSV এক্সপোর্ট" (super admin); pagination 25 / 50 / 100. Empty and no-match states. A view is logged (`view_list`, the count only).
2. The scheduling dialog: date, time, place (defaults from settings), optional note, a preview of the email, the number of recipients and how many will be skipped; then the progress bar, batches of 10, a wait when the hourly SMTP pace (`MAIL_MAX_PER_MINUTE`) is reached, the summary (sent, failed, skipped, not sent because email is not set up) and "ব্যর্থগুলো আবার চেষ্টা করুন".
3. `/admin/applications/[id]`: "তালিকায় ফিরুন"; the profile card (photo or initials, name, registration number, chips for department, class, new/old and residency, status badge); the form's sections as titled label/value grids, then the office block; the history timeline (managers); a side panel that stays in view (lg): the next action by status (Phase 6: পরীক্ষার তারিখ দিন / তারিখ বদলান, পুনর্বহাল করুন), বাতিল করুন with a reason, মুছে ফেলুন (super admin, type the registration number), the office note, the PDF buttons, ইমেইল আবার পাঠান, WhatsApp. A view is logged (`view_application`).
4. `/admin/emails` (managers): date, recipient, type, status (icon + word), error, who, a link to the application; filters by type and status; "আবার পাঠান" on a failed row; pagination.

Client components (and why): the list's selection and bulk bar, the dialogs (schedule, email, cancel, delete), the note form, the WhatsApp menu. The rest are Server Components. No chart code on these routes.

## Seed (local only)

`tests/e2e/sample-applications.ts` makes 200 applications with Bengali names, districts from `content/locations.json`, the real departments and classes, dates spread over the last 10 weeks and every status (with the fields each status needs). Only the stand-in imports it, when started with `STAND_IN_SAMPLES=200`; it writes into the stand-in's in-memory PGlite and nowhere else. There is no path from it to a remote database.

## Checks

lint, typecheck, unit (filter parsing, CSV, WhatsApp link, email kinds per status), database tests, build (public routes static), perf:js, e2e against the stand-in (list, filters, select all, scheduling with captured emails and the progress, profile, note, cancel, restore, delete, CSV, email log and resend, every role's limits), screenshots at 375 and 1440 in light and dark.
