# Plan · Phase 7: exam day, results, enrolment, /status, the dashboard, the audit log

Written for the overnight queue (2026-12-14) before building, and checked against CLAUDE.md, DESIGN.md (§10 charts), docs/00, docs/01 ("The admission workflow", "Roles"), docs/02 ("Dashboard", "Exam day", "Status", "Other admin screens"), docs/04, docs/05 ("Status rules") and docs/06. Branch `phase-7/results` from `phase-6/applications`.

## Scope (from docs/07 → Phase 7)

1. **Exam day** `/admin/exams`: pick an exam date → the applicants scheduled for it in a compact entry table (উপস্থিত / অনুপস্থিত, প্রাপ্ত নম্বর, পূর্ণমান default from settings, উত্তীর্ণ / অনুত্তীর্ণ, নির্ধারিত জামাত default the class applied for, ভর্তির শেষ তারিখ default today + settings' days, মন্তব্য). Each row saves on its own (spinner, saved mark). Managers also: "এই তারিখের সব ফলাফল প্রকাশ করুন" and "যারা আসেনি সবাইকে অনুপস্থিত চিহ্নিত করুন". The examiner sees this screen and read-only application pages only.
2. **Mark absent** (examiner or manager): status `absent`, the "absent, registration cancelled" email.
3. **Save result** (examiner or manager): marks, total, pass or fail, remark, class, last date to enrol; status `passed` / `failed`; `examined_by`, `examined_at`. A correction (passed ↔ failed) is allowed by the status rules until published; after publication only a manager may change it (D7-x).
4. **Publish results** (manager): per exam date; sets `result_published_at` and sends the result email with the personal result sheet PDF, in batches of 10 with the mail pace and a progress bar (the same dialog pattern as Phase 6's scheduling).
5. **Confirm enrolment** (manager): দাখেলা নং and রশিদ নং → `admitted`, with the "admission confirmed" email (a checkbox, on by default). From the profile's next action: a passed application whose result is published, and an old (পুরাতন) student who is pending or scheduled (docs/05: old students may be admitted without the exam).
6. **/status** (public, static): registration number + mobile or WhatsApp + Turnstile → a timeline (আবেদন গৃহীত → পরীক্ষার তারিখ → ভর্তি পরীক্ষা → ফলাফল → ভর্তি) with the current step, the exam date and place, the result only after publication (marks, class, last date to enrol), and the PDF buttons (application form; result sheet once published), opened by the access token. One message for a wrong pair. Server Action `checkStatus`: Zod, Turnstile, honeypot `website`, 3-second minimum, per-IP limit, length limits; `application_status_lookup` through the secret key (service_role). The checker is a client component; the page stays static (`ensureStatic`); `?reg=` prefill read with `useSearchParams` inside `<Suspense>` (docs/00).
7. **Success page**: the "আবেদনের অবস্থা দেখুন" link to `/status?reg=<number>` (`content/form.json` → `success.status_link`, already written).
8. **Dashboard** `/admin`: session filter at the top (current session by default); the cards row (exists); a per-department breakdown as bars with percentages; a status overview (dot, count, percentage, label always); the stat tiles (docs/02's nine); five charts with table views, loaded with `next/dynamic` in one client island (Recharts through `components/ui/chart.tsx`, DESIGN.md §10 colours by meaning, one axis, Bengali digits, "টেবিল আকারে দেখুন"); the lists আজকের পরীক্ষা (link to the exam-day screen) and সাম্প্রতিক কার্যক্রম (last 10 audit rows, super admin only); then "সাম্প্রতিক আবেদন" (the latest 10). Not taken from the owner's reference: payments, coupons, billing, IP addresses, birthdays, referral sources.
9. **Audit log** `/admin/audit` (super admin): date, person, action in Bengali, the application (if any), details; filter by person, action and dates; 50 a page; read-only.
10. **lighthouserc.json**: add `/status`.

## Database (new migration `20261216090000_results_dashboard.sql`; no applied migration edited)

| Function | Security | For |
|---|---|---|
| `admin_dashboard(p jsonb)` | invoker (RLS decides) | `session`: tiles, weekly counts (Saturday–Friday, Dhaka, whole history), per department (exam taken, passed, failed, absent), by status, by home division, the funnel, today's exams, the latest 10 applications |
| `admin_exam_dates()` | invoker | Each exam date (Dhaka) with how many are scheduled, done and published, for the date picker |
| `admin_audit_log(p jsonb)` | invoker (audit_log is super-admin-only by RLS) | Filters `actor`, `action`, `from`, `to`, paging; each row with the person's name and the registration number (from the application, or from the detail of a deleted one) |

The exam-day rows come from Phase 6's `admin_application_rows` with its `exam_date` filter (whole rows, every column the table needs). Rights: execute revoked from public, anon, service_role; granted to authenticated. The grants test's pinned list grows by three; each is refused to anon.

## Server Actions (`src/actions/admin/results.ts`)

`saveResult`, `markAbsent` (permission `results`); `publishPlan(date)`, `publishResults({ids ≤ 10})`, `absentPlan(date)`, `markAbsentMany({ids ≤ 10})`, `confirmAdmission` (permission `manage`). Each checks the session, the role and the status in the server; the database trigger checks again. Emails through Phase 4's `sendEmail`, logged in `email_log` and the audit.

## Client components and why

- Exam-day row forms (per-row save with a spinner), the bulk progress dialog (reused), the confirm-enrolment dialog.
- The dashboard's chart island (Recharts), loaded with `next/dynamic` so the rest of the page is server-rendered; the tables beside each chart are server data passed in.
- The status checker (form, Turnstile on first touch, result).

## Content

New words in `content/admin.json` (`exams`, `results`, `enrol`, `dashboard` additions, `audit`) and a new `content/pages/status.json` for `/status`; listed in `docs/review/STRINGS.md` → Item 5. Status labels and email wording reuse `messages.json`.

## Checks

lint, typecheck, unit (dashboard week bucketing, status timeline steps), database tests (the three functions, RLS and rights), build (`/status` static), perf:js, Lighthouse on `/status`, e2e: the whole workflow end to end for each role (examiner saves a result and marks absent; admin publishes and confirms enrolment; super admin reads the audit log; the family's /status before and after publication), plus the earlier specs.
