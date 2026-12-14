# 05 · Database

Supabase (Postgres). The schema is in `docs/database/init_admission.sql`; it becomes the first file in `supabase/migrations/` (see `08-SETUP.md`, step 10).

It was run on 2026-12-10 in a local Postgres 16 with stand-ins for Supabase's roles (`anon`, `authenticated`, `service_role`) and `auth.uid()`, and every access and status check in this document passed (45 checks: 29 actions that must be refused were refused, 16 that must work did; they cover what each role may read and change, the status rules, the registration numbers and the add-only log). It has not been run on a real Supabase project yet: that is step 10 of the setup. Phase 0 turns the same checks into `tests/db/` (PGlite).

The database holds applicants' details: names, dates of birth, addresses, phone numbers, photos of children. Treat every row as private.

## Tables

### `public.applications` — one row per application

Groups of columns (types and limits are in the SQL):

| Group | Columns |
|---|---|
| Identity | `id`, `reg_no` (unique, `MFQ-YY-NNNN`), `access_token` (64 hex characters, unique), `session_label`, `created_at`, `updated_at` |
| Type | `admission_type` (`new`, `old`), `residency` (`residential`, `non_residential`), `department_id`, `class_level_id` (empty when the department has no classes; migration of 2026-12-13) |
| Student | `student_name`, `date_of_birth`, `birth_reg_no`, `father_name`, `father_occupation`, `mother_name`, `mother_occupation`, `photo_path` |
| Guardian | `guardian_name`, `guardian_relation`, `guardian_mobile`, `whatsapp`, `email` |
| Addresses | `perm_address`, `perm_post_office`, `perm_upazila`, `perm_district`, `perm_division`, and the same five with `pres_` |
| Earlier schooling | `prev_institution`, `prev_institution_address`, `last_class_studied`, `last_exam_result` |
| Pledges | `student_pledge`, `guardian_pledge` (both must be true), `pledge_accepted_at` |
| Workflow | `status`, `exam_at`, `exam_venue`, `exam_notified_at` |
| Result | `marks_obtained`, `total_marks`, `examiner_remark`, `examined_by`, `examined_at`, `assigned_class_id`, `result_published_at` |
| Enrolment | `admission_deadline`, `admitted_at`, `admission_no`, `receipt_no` |
| Office | `cancel_reason`, `staff_note` |

Mobile numbers are stored as `01XXXXXXXXX` (checked). Emails are stored in lower case. One live application per student per session: a unique index on (`session_label`, `student_name`, `date_of_birth`, `guardian_mobile`) for rows that are not `cancelled` or `absent`.

Checks tied to status: `exam_scheduled` needs `exam_at`; `passed` and `failed` need marks; `passed` needs `admission_deadline`; `admitted` needs `admission_no`; marks lie between 0 and the total.

Indexes: (`status`, `created_at desc`, `id desc`) for the tabs, `created_at desc`, (`department_id`, `status`), `exam_at`, (`session_label`, `created_at desc`), `guardian_mobile`.

### `public.departments`, `public.class_levels`

A department (`name`, `sort_order`, `is_active`) has classes (`name`, `sort_order`, `is_active`); a department may have none. Hidden ones (`is_active = false`) are not offered in the form but keep their applications. A department or class that has applications cannot be deleted (foreign key).

The madrasa's list is seeded by `supabase/migrations/20261213120000_departments_and_optional_class.sql` (owner, 2026-12-13; `docs/handoff/registration-form-2027.md`), in this order: নাজেরা বিভাগ, হিফজ সবকী বিভাগ, হিফজ শোনানী বিভাগ, প্রতিযোগিতা বিভাগ, কিতাব বিভাগ, ইফতা বিভাগ. Only কিতাব বিভাগ has classes: ইবতেদায়ী, মিজান, নাহবেমীর, হেদায়াতুন্নাহু, কাফিয়া, শরহে বেকায়া, জালালাইন, মেশকাত, তাকমীল, আদব. The seed adds only what is missing, so running it twice changes nothing (`tests/db/seed.test.ts`).

### `public.settings` — one row

`registration_open` (starts **false**), `closed_message`, `contact_phones`, `session_label`, `exam_venue`, `exam_time`, `total_marks`, `admission_deadline_days`, `mfa_required` (starts **true**), `updated_at`, `updated_by`.

### `public.staff` — who may use the admin

`user_id` (references `auth.users`), `full_name`, `role` (`super_admin`, `admin`, `examiner`), `is_active`, `created_at`, `added_by`. A trigger refuses any change or delete that would leave no active super admin, from any path, and logs members added, removed, enabled, disabled and role changes.

### `public.email_log` — every email attempt

`at`, `application_id`, `to_email`, `kind` (the seven emails), `status` (`sent`, `failed`, `skipped`), `error`, `sent_by`.

### `public.audit_log` — who did what

`at`, `user_id`, `actor_name` (copied at the time, so a deleted user keeps their name), `action`, `application_id`, `detail` (jsonb: registration number, old and new status, the exam time, counts of a list or export; never a name, phone, address or note text).

**Add-only.** Triggers refuse every `update`, `delete` and `truncate` on it, for every role, `postgres` included. A correction is a new row. It has no foreign keys on purpose: a row outlives the application and the user it speaks about.

Actions written by triggers: `application_submitted`, `status_changed`, `exam_scheduled`, `result_saved`, `result_published`, `note_changed`, `application_deleted`, `member_added`, `member_removed`, `member_enabled`, `member_disabled`, `role_changed`, `registration_opened`, `registration_closed`, `settings_changed`. Actions written by the app through `log_event()`: `view_list`, `view_application`, `view_audit`, `export`, `email_sent`, `whatsapp_opened`, `pdf_downloaded`, `login`, `logout`, `mfa_enrolled`, `mfa_removed`, `password_changed`, `member_invited`. A new action is added to the list inside `log_event()` in a new migration.

### `public.reg_counters`

One row per two-digit year with the last number given. Only `submit_application()` touches it.

### Storage

Private bucket `applicant-photos` (JPEG only, 400 KB limit), created by the migration. No Storage policy for any API role: only the server with the secret key uploads, signs URLs (60 seconds) and deletes.

## Status rules (enforced by a trigger, not only by the app)

| From | May go to |
|---|---|
| `pending` | `exam_scheduled`, `cancelled`; `admitted` for an old (`পুরাতন`) student |
| `exam_scheduled` | `absent`, `passed`, `failed`, `cancelled`; `admitted` for an old student; rescheduling keeps the status |
| `passed` | `admitted`, `failed` (a correction), `cancelled` |
| `failed` | `passed` (a correction), `cancelled` |
| `absent` | `pending` (restored, to be scheduled again) |
| `cancelled` | `pending` (restored) |
| `admitted` | `cancelled`, by a super admin only |

An **examiner** may change only: `status` (to `absent`, `passed`, `failed`, from `exam_scheduled`, `passed` or `failed`), marks, total, remark, `examined_by`, `examined_at`, `assigned_class_id`, `admission_deadline`, `cancel_reason`. Anything else is refused by the trigger. Nobody can change `id`, `reg_no`, `access_token`, `session_label` or `created_at`.

A change made with no staff session (a migration, the SQL editor) skips the status and role checks but is still logged, with the actor `system`.

## Functions

| Function | Who may call it | What it does |
|---|---|---|
| `submit_application(p jsonb)` | `service_role` (the server) | Refuses when registration is closed (`registration_closed`); refuses a department that is not offered, a class that is hidden or belongs to another department, and a class sent for a department without classes (`invalid_class`); refuses a missing class only when the department has active classes (`class_required`); gives the next registration number (no gaps, safe under simultaneous submits); inserts only the form's columns (a `status` or marks in the payload are ignored); logs it; returns `id`, `reg_no`, `access_token` |
| `public_config()` | `service_role` | Registration state, closed message, phones, session, active departments with classes |
| `application_status_lookup(reg_no, mobile)` | `service_role` | The status page's data; the result is hidden until published (`exam_done` instead of `passed`/`failed`); the class name is empty when the application has none |
| `application_by_token(token)` | `service_role` | One application with its department and class names (the class empty when it has none), for the PDF links |
| `log_event(action, application_id, detail)` | `authenticated`, staff only | Adds an audit row for things the tables cannot see |
| `my_access()` | `authenticated` | The caller's own role, state, name and the MFA rule, before the second factor (Phase 5) |
| `update_my_name(p_name)` | `authenticated`, staff only | A member changes their own name (2–100 characters); logged as `member_renamed` (Phase 5) |
| `application_counts()` | `authenticated` (security invoker, so RLS decides) | Totals by department and by status, for the sidebar and the dashboard (Phase 5) |
| `admin_applications(p jsonb)` | `authenticated` (security invoker) | One page of the applications list with its department and class names, the filter's total and the count per status tab. `p`: `status`, `department`, `class`, `type`, `residency`, `from`/`to` (application dates, Dhaka), `exam_date`, `published` (`yes`/`no`), `ids`, `q` (already escaped for `ilike`: registration number, name, email), `q_digits` (the mobile), `page`, `size` (1–100) (Phase 6) |
| `admin_application_rows(p jsonb)` | `authenticated` (security invoker) | Whole rows for the same filter with the names joined, newest first, at most 5000: the profile, the CSV and the emails (Phase 6) |
| `admin_application_ids(p jsonb)` | `authenticated` (security invoker) | Only the ids for the same filter, at most 5000: "select all matching" (Phase 6) |
| `application_history(p_id)` | `authenticated`, managers only (security definer; anyone else gets `42501`) | One application's timeline: its audit rows (without `view_application` and `email_sent`, which the email rows already show) and its `email_log` rows, with the staff names, newest first, at most 300. A definer function because `audit_log` stays readable only by the super admin (Phase 6) |
| `admin_email_log(p jsonb)` | `authenticated` (security invoker, so only managers see rows) | The email log screen: `kind`, `status`, `page`, `size`, with each row's registration number, application status and sender's name (Phase 6) |
| `admin_dashboard(p jsonb)` | `authenticated` (security invoker; RLS decides) | The dashboard for `session` (default: the current one): the nine tiles, counts by status, applications per week (Saturday–Friday, Asia/Dhaka, the whole history), per department (total, exam taken, passed, failed, absent), per home division, the funnel, today's exams, the latest 10 applications and the last 10 audit rows (empty for anyone but the super admin, by RLS) (Phase 7) |
| `admin_exam_dates()` | `authenticated` (security invoker) | Each exam date (Asia/Dhaka) with how many are on it, waiting, done and published, newest first, for the exam-day picker (Phase 7) |
| `admin_audit_log(p jsonb)` | `authenticated` (security invoker; only the super admin sees rows) | The audit log screen: `actor`, `action`, `from`, `to`, `page`, `size` (at most 100), each row with the person's name and the registration number (from the application, or from the detail of a deleted one), and the list of people for the filter (Phase 7) |
| `private.application_matches(a, p)` | `authenticated` (used inside the functions above) | The one filter all of them share |

## Access rules

RLS is on for every table. **`anon` has nothing**: no table right, no function.

| Table | `authenticated` (must be an active staff member) | `service_role` |
|---|---|---|
| `applications` | read: all staff · update: all staff, limited by the trigger · delete: super admin · insert: nobody | nothing (functions only) |
| `departments`, `class_levels` | read: all staff · change: managers | nothing |
| `settings` | read: all staff · update: managers (`mfa_required`: super admin) | nothing |
| `staff` | read: all staff · change: super admin | nothing |
| `email_log` | read: managers · insert: staff, in their own name | insert |
| `audit_log` | read: super admin · no insert, update or delete | nothing |
| `reg_counters` | nothing | nothing |

"Manager" = `super_admin` or `admin`. A signed-in Auth user without an active `staff` row sees zero rows everywhere. While `settings.mfa_required` is on, a member counts as staff only with an `aal2` token (past the authenticator): the policy helpers check it, so an `aal1` token also sees zero rows (Phase 5).

New tables and sequences in `public` get no rights for the API roles by default (the migration sets default privileges). Functions are different: Postgres gives every new function `EXECUTE` to everyone, so **every migration must revoke it** for each new function and grant it on purpose.

## Changing the schema

- A new file in `supabase/migrations/` (`npx supabase migration new <name>`). Never edit an applied migration.
- After a change: `npx supabase gen types typescript --linked > src/lib/supabase/database.types.ts`.
- Claude never runs a command against the remote database. It writes the migration and the owner runs `npx supabase db push` (`08-SETUP.md`).
- Every new table: RLS on, no `anon` right, an entry in this document and in `tests/db/`.
