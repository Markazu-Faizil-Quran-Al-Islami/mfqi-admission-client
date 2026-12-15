# Overnight queue report (started 2026-12-13)

One entry per item, in queue order. Branches are stacked: each starts from the previous item's branch, and each draft pull request has that branch as its base. Nothing is merged; nothing reached production. New words are in `STRINGS.md`, choices taken without the owner in `DECISIONS.md`.

## Item 1 · Search visibility

Branch `seo/home-search` (from `phase-3/admission-form`); draft pull request #8. CI passed on 78d40d4 (lint, typecheck, tests, build, check:share, check:seo, Lighthouse, perf:js, audit).

**Built**
- a. "(MFQI)" after the madrasa's name in the three titles and three descriptions; the English and Arabic descriptions now begin with the name and "(MFQI)". The six strings and their lengths are in `STRINGS.md`; "(MFQI)" ends by character 43 in every title, so no reordering was needed. The content source test now checks the exact new form (the old words plus the name and "(MFQI)"), not a looser one.
- b. One JSON-LD block on `/`, `/en` and `/ar`, in the server-rendered HTML (`src/lib/structured-data.ts`, rendered by `home-page.tsx`): a WebSite (name in the page's language, alternateName "MFQI" and the other two names, url, inLanguage) and an EducationalOrganization (name, alternateName, url, logo and image absolute, foundingDate 2014, postal address with postal code 1216 and country BD, geo 23.7900004 / 90.3424628, the map link, the three phone numbers and the email the page shows, sameAs with the madrasa's Facebook page and Al Fayez Media's Facebook and YouTube). Every value is read from content; nothing is typed into the code. No JavaScript added (the home pages' first-load JavaScript is unchanged to the byte, 151,558 bytes brotli).
- Tests: `tests/unit/structured-data.test.ts` (5 tests: both nodes, names, absolute https addresses, the facts); `scripts/check-seo.ts` (`npm run check:seo`, now a CI step after `check:share`) checks the built pages: exactly one JSON-LD block on each home page, that it parses, that url, logo and image are absolute https; one H1; canonical and hreflang; no noindex on any public page.
- e. The owner's steps in `docs/08-SETUP.md` → "Search": the Netlify redirect of `mfqi.netlify.app` to `https://mfqi.org` (a `_redirects` file), and the website field on Google Maps, the two Facebook pages and the YouTube channel.

**c. Checked (nothing was broken, nothing changed)**
- One H1 on each home page, and it is the madrasa's name: "মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা", "Markazu Faizil Quran Al-Islami Dhaka", "مركز فيض القرآن الإسلامي دكا". The other public pages have one H1 each.
- Canonical: absolute on every public page (`https://mfqi.org`, `/en`, `/ar`, `/apply`, `/pledges`, `/terms`, `/privacy`). hreflang bn, en, ar and x-default on the three home pages and in the sitemap.
- robots.txt: allows everything except `/admin`, `/api`, `/dev`; names `https://mfqi.org/sitemap.xml`.
- sitemap.xml: `/`, `/en`, `/ar` (with alternates), `/apply` (already there since Phase 3), `/pledges`, `/terms`, `/privacy`. `/apply/success` is not listed and is noindex, as intended.
- Icons: `icon.png` 64x64 and `apple-icon.png` 180x180, linked from every page. Not broken; Google recommends a multiple of 48px for the favicon in results, and 64px is accepted.
- No noindex on any public page in a production build.

**d.** "MFQI" is in no visible text and none was added; two possible places are in `DECISIONS.md` (D1-6).

**Checks**: lint and typecheck clean; unit and component tests 706/706; database tests 232/232; build static; `check:share` and `check:seo` pass on a build with the Production address; perf:js `/`, `/en`, `/ar` 148.0 / 150 KiB each (unchanged). No end-to-end test was needed beyond `check:seo` (no interaction added).

**Decisions**: D1-1 to D1-6 in `DECISIONS.md`.

**New strings**: the six titles and descriptions in `STRINGS.md`.

**Owner's steps**: `docs/08-SETUP.md` → "Search".

**Not proven here**: how Google shows the result (name, logo, sitelinks) is Google's choice and takes days after indexing; the Rich Results Test can be run only against the live address (owner's step 3).

## Item 2 · Phase 4, email and PDF

Branch `phase-4/email-pdf` (from `seo/home-search`); draft pull request #9. Plan: `docs/plans/phase-4.md` (written and checked against CLAUDE.md, DESIGN.md, docs/02, 03, 04, 05 and 06 before building).

**Built**
- The two PDFs with pdfkit and the fonts in `assets/fonts` (`src/lib/pdf/`): **ভর্তি আবেদনপত্র** (header band with the Arabic and Bengali names, address and phones; title and session; the number in the accent box; the photo or the empty photo box; every answer in the form's sections with the form's own labels; the pledge line; signature lines for student and guardian; the empty "অফিস কর্তৃক পূরণীয়" block; footer sentence and page numbers; two A4 pages, D2-2) and **ভর্তি পরীক্ষার ফলাফল পত্র** (details, the result as a badge with its word, marks / total, assigned class, deadline, the examiner's remark, for a pass what to bring, signature lines for the examiner and the muhtamim; one page). Bengali in Noto Sans Bengali, the number and email in Helvetica, Arabic in Amiri with `rtla`; every block measured before it is drawn, so long answers flow onto the next page instead of overlapping.
- The mail module (`src/lib/mail/`): the Nodemailer transport (SMTP with short timeouts; a local capture folder for tests, refused on Vercel; none → "skipped"), one inline-styled template (dark band with both names, white body, table, notice box, one button, signature, footer with phones and the status link) plus a plain-text version, the seven emails built from `messages.json`, and `sendEmail`, which never throws and writes `email_log` (sent / failed with a short reason, email addresses removed / skipped).
- `GET /api/pdf/application/<token>` and `/api/pdf/result/<token>`: 64-character token only, `private, no-store`, `inline`, `noindex`; the result sheet is refused until published (staff exception in Phase 5, D2-5). 404 for anything else, also without a configured project.
- After a successful submit, `after()` builds the application PDF and sends the registration email; the family does not wait; a failure is logged and the application stays saved.
- `/apply/success` shows again the "আবেদনপত্র ডাউনলোড করুন" button (the PDF by the token) and the sentence about the copy sent by email. `docs/02` updated.
- DESIGN.md colors for email and PDF in one file (`src/lib/print-colors.ts`), each value checked against its token in `globals.css` by `tests/unit/design-tokens.test.ts`.
- The e2e stand-in now answers the photo download and the `email_log` insert (as `service_role`, so the real insert-only grant is exercised) and runs a small SMTP server that refuses every password.
- `npm run preview:documents` writes both PDFs and all seven emails for a made-up application into `preview/` (git-ignored).

**Shown (git-ignored folder `preview/`, made-up data only)**
- Application PDF: `F:\Mfqi Admission\mfqi-admission-client\preview\application.pdf`, picture of both pages `F:\Mfqi Admission\mfqi-admission-client\preview\application.png`
- Result sheet, pass: `F:\Mfqi Admission\mfqi-admission-client\preview\result-passed.pdf` and `.png`; fail: `F:\Mfqi Admission\mfqi-admission-client\preview\result-failed.pdf` and `.png`
- One email as HTML: `F:\Mfqi Admission\mfqi-admission-client\preview\email-registration.html` (pictures at 375 and 800 wide: `email-registration-375.png`, `email-registration-800.png`); the other six emails beside it, each with its plain-text version.

**Done condition**
- *Submitting the form sends an email with a correct Bengali PDF:* end-to-end against the stand-in (375 and 1440, light and dark), each submit's email was captured with `MFQ-26-000N.pdf` attached and logged `sent`; the PDF route answered `application/pdf`, `private, no-store`; a wrong or short token and an unpublished result answered 404. Bengali shaping (conjuncts, reph, vowel signs) and Arabic joining checked by eye in the pictures.
- *A wrong SMTP password is logged as failed while the application is still saved:* the app was started against the stand-in's refusing SMTP server; the submit succeeded, the application is in the database, and `email_log` says `failed` with `EAUTH 535: Invalid login: 535 5.7.8 Authentication failed`. The server log held one line, "email registration failed": no name, address or password. The same is a unit test with a real Nodemailer connection.

**Checks**: lint and typecheck clean; unit, component and database tests 968/968 (29 new: the seven emails, both PDFs, sending and logging, the print colors); content check passes; build: every public route static, the two PDF routes on demand; `check:share` and `check:seo` pass; perf:js `/` 148.5 / 150 KiB, `/apply` 186.6 / 190 KiB, `/pledges` 146.7 / 150 KiB (within budget); end-to-end `apply.spec` 5/5 with capture, and the 375 light case again with the wrong password. Local Lighthouse TBT is not usable on this computer (even the static `/pledges` measured 4.4 s, benchmark index 300–1100); CI is the verdict. CI passed on 65bc292 (lint, typecheck, tests, build, check:share, check:seo, Lighthouse assertions on the seven public pages, perf:js, audit).

**Decisions**: D2-1 to D2-12 in `DECISIONS.md`.

**New strings**: the words of the two PDFs (`content/pdf.json`) and the registration email's three row labels, in `STRINGS.md`.

**Owner's steps**: `docs/08-SETUP.md` → "Step 16": the mailbox, SPF and DKIM, the eight `SMTP_*` / `MAIL_*` variables in Vercel Production, and one test submit with a check of `email_log`. No database change.

**Not proven here**
- Real sending: no SMTP settings exist; delivery to an inbox (not spam), the hosting's hourly limit and how Gmail or a phone shows the email are untested until the owner's step 16.3.
- The PDF routes and `after()` against the real Supabase project (only the stand-in with the real migrations).
- `/apply/success` measured LCP 5.3 s locally: its number appears only after the page's script runs (as in Phase 3; the page is not in the Lighthouse list). Worth a look in Phase 7 when `/status` is added to the list.
- I-21 (the doubled words in the cancellation message) is still open for the owner (D2-11).

## Item 3 · Phase 5, staff admin

Branch `phase-5/staff-admin` (from `phase-4/email-pdf`); draft pull request #10. Plan: `docs/plans/phase-5.md` (written and checked against CLAUDE.md, DESIGN.md, docs/01, 02, 04, 05 and 06 before building).

**Built**
- **Sign-in with the authenticator:** `/admin/login` (email, password, Turnstile through Supabase's captcha setting), `/admin/mfa` (the 6-digit code; Bengali digits accepted), `/admin/mfa/setup` (QR code and key, first code), `/admin/forgot` (the same answer whether or not the address exists), `/admin/auth/confirm` (the invitation and reset links: one-time token → session) and `/admin/set-password`. The sign-in screens stand on the dark band with the rings behind the card (DESIGN.md §8).
- **Access in layers:** `src/proxy.ts` matches `/admin/:path*` only (refreshes the session, sends a visitor without one to sign-in, ends a session idle for an hour, `private, no-store`); `requireStaff()` in every page and action (session by `getClaims()`, active staff row, `aal2` while required, 8 hours since sign-in); one role table (`src/lib/admin/permissions.ts`, docs/01 → Roles) for menu, pages and actions; and in the database, a new migration so the staff rules themselves require `aal2` (D3-1). The admin runs as the signed-in person (RLS decides); the secret key only for the Auth admin API. Every `/admin` answer is `private, no-store` and `noindex`.
- **The admin shell:** sidebar on the dark band (264px; a sheet up to 1100px), the current item marked with the lime bar, "আবেদনসমূহ" with the pending count and under it one link per active department with its count, opening the list filtered to it; top bar with the page title, the registration state as a badge (icon and word), the theme switch and the user menu (name, role, আমার অ্যাকাউন্ট, লগআউট). Loading skeleton, "অনুমতি নেই" for a page a role may not use, an error screen with a retry.
- **Dashboard first row** (Phase 7's opening row, D3-5): the total and one card per department.
- **Users** (super admin): the team with role, state and whether the authenticator is on; invite (email from Supabase with the madrasa's template), change role, disable or enable (at once; D3-3), remove (with a confirmation). One's own row has no actions; the database keeps at least one active super admin.
- **Settings** (managers): the registration switch with a confirmation, the closed message and phones, the session label, the exam defaults, departments and classes (add, rename, move up or down, hide or show, delete with a confirmation; refused with a plain message when applications use it), and for the super admin the MFA rule. Every change the public pages read calls `updateTag("public-config")`: `/apply` follows at once, without a redeploy (checked end to end).
- **My account:** name, password, and moving the authenticator to a new phone.
- **The queue addition:** when the server answers "closed" to a form opened earlier, the "চলছে" pill, the intro, the steps and "what to keep ready" hide too, and the page goes to its top, so it matches the closed page (D3-13).
- `content/admin.json` holds every word (all new, `STRINGS.md`).
- **The e2e stand-in** gained a small Supabase Auth (password sign-in, refresh, TOTP factors, emailed one-time links, the admin API, HS256 tokens) and PostgREST's table and RPC calls, run as the caller's role so the real grants and RLS decide. Its super admin's password is made up at each start and the tests' member passwords at each run, so the repository holds no fixed credential (the project's secret-scanner hook flagged the first, fixed test values; it was not bypassed). For the same hook, the sign-in label's key is `login.password_label` (its wording unchanged).

**Done condition** (docs/07): *each role signs in with the authenticator and sees only its menu; the registration switch changes /apply at once.* End to end against the stand-in (`tests/e2e/admin.spec.ts`, 11 tests): the super admin's first sign-in goes through the authenticator set-up, then the full menu with the department links; a second sign-in asks for the code; an invited admin and an invited examiner each set a password (a weak one refused) and an authenticator and see five and three menu items; the examiner gets "অনুমতি নেই" on Users and Settings; an invitation link works once; closing registration shows the closed notice on `/apply` at once, reopening brings the form back; the session label changes `/apply` at once; a class added and deleted; a bad phone refused; a disabled member is sent to sign-in on the next click and cannot sign in again; an idle hour ends the session; the reset link sets a new password and then asks for the code; My account at 375 (menu sheet, name change). `apply.spec.ts` 5/5 with the queue addition's checks.

**Checks**: lint and typecheck clean; unit, component and database tests 993/993 (new: the role table and `requireStaff`'s decision, 7; the migration's `aal2` rule, `my_access`, `update_my_name`, `application_counts` and the grants, in the database tests); content check passes; build: every public route static, the admin rendered per request; `check:share` and `check:seo` pass; perf:js `/` 148.5 / 150 KiB, `/apply` 187.0 / 190 KiB (+0.4 for the queue addition), `/pledges` 146.7 / 150 KiB; end to end `admin.spec` 11/11 and `apply.spec` 5/5, run in that order on one stand-in. Local Lighthouse: CLS 0 on `/`, `/apply`, `/pledges`; TBT again not usable on this computer (`/pledges`, unchanged, 3.3 s); CI is the verdict. CI passed on 49777c8 (lint, typecheck, tests, build, check:share, check:seo, Lighthouse assertions on the seven public pages, perf:js, audit).

**Screens** (git-ignored, made-up data): `F:\Mfqi Admission\mfqi-admission-client\preview\admin\` — sign-in, authenticator set-up, dashboard, users, settings and account at 1440 and 375 in light and dark, the menu sheet and the close confirmation at 375.

**Decisions**: D3-1 to D3-13 in `DECISIONS.md`.

**New strings**: all of `content/admin.json`, and the Supabase invitation and reset emails, in `STRINGS.md`.

**Owner's steps**: `docs/08-SETUP.md` → "Step 17": run the migration, Supabase Auth settings (TOTP, captcha with the `Staff sign-in` widget, redirect URLs, the two email templates), `NEXT_PUBLIC_TURNSTILE_ADMIN_SITE_KEY` in Vercel, the first super admin, and four checks on Production. Step 15's "redeploy after every registration change" now applies only to changes made in the SQL Editor.

**Not proven here**
- Nothing ran against the real Supabase project. The sign-in, the authenticator, the emailed links and the Auth admin API were tested only against the stand-in, which follows Supabase's documented answers but is not Supabase: its captcha check (the stand-in ignores the token), rate limits, the invitation and reset emails themselves (the stand-in keeps the links instead of mailing them), token refresh timing, what a ban does to an open session, whether a re-invitation is allowed (D3-11) and whether a password change needs the code (D3-12).
- The migration was run only in PGlite (database tests and stand-in), not on the remote project.
- Two layers keep a disabled member out (`is_active` on every request, then the ban); the e2e proves the first.

## Item 4 · Phase 6, applications

Branch `phase-6/applications` (from `phase-5/staff-admin`); draft pull request #11. Plan: `docs/plans/phase-6.md` (written and checked against CLAUDE.md, DESIGN.md, docs/02, 04, 05 and 06 before building).

**Built**
- **The applications list** (`/admin/applications`): status tabs with counts (docs/02's eight), search by registration number, name, mobile (Bengali digits accepted) or email, a filter panel (department, class, new/old, residency, application dates, exam date, published or not), 25/50/100 per page. The table from 760px (photo or initial, name, registration number, department and class, mobile, dates, status badge with icon and word, email / message / details as icon buttons with full names), cards on phones. Select a row, the page, or "all {count} matching the filter"; a bar at the bottom with the count, the bulk exam email and the CSV export.
- **Bulk exam scheduling**: the dialog takes date, time, place and a note, shows the email as it will go (preview of the first), then sends at most 10 ids per call, 4 emails at a time on the server, with a progress bar, the mail pace (default 20 a minute: the dialog waits and says so), and a summary with sent / failed / skipped / not sent; failed ones can be retried. Each email carries the application form PDF; `exam_notified_at` is set for the sent ones.
- **One application as a student profile** (`/admin/applications/[id]`): "তালিকায় ফিরুন"; the profile card (photo or initial, name, registration number, applied date, chips for department, class, new/old and residency, the status badge); the form's sections as titled groups of label/value pairs in a grid (the same answers as the PDF); the exam and office cards; on the right a panel that stays in view (first on phones) with the next action by status, cancel and delete, the PDF links, "ইমেইল আবার পাঠান", the WhatsApp button (default message by status, the others in its menu) and the office note; the history timeline (managers). Status changes are buttons under the database's rules, never a free select (D4-3).
- **Cancel** (reason required, cancellation email), **restore**, **delete** (super admin; the registration number typed to confirm; photo removed; the audit keeps only the number), **office note**, **CSV export** (D4-5), **the email log** (`/admin/emails`, managers: kind and status filters, "আবার পাঠান" on failed rows).
- Every list view, profile view, export, email, WhatsApp click and PDF opened is logged with who did it.
- **Database**: migration `20261215090000_applications_admin.sql` with five functions and one shared filter (D4-1); no table changed; execute revoked from everyone and granted to `authenticated` only.
- **Sample data**: 200 made-up applications for the local stand-in only (D4-15).
- **Two fixes found on the way** (both affect Phase 5's screens too): (1) every admin render logged "Next.js encountered the unstable value Date.now() while prerendering" (supabase-js reads the clock as it starts); `sessionClient()` now awaits `io()` first, and the app log is clean. (2) A form whose page re-renders without it (the cancel form of an application just cancelled) lost its confirmation toast; `ActionForm` now shows the toast as the answer arrives.
- The stand-in gained Storage's signed URLs, `POST /__test/staff` (a member of a given role, random password) and prints the cause of any error it answers with 500.

**Done condition** (docs/07): *the whole list → one application → bulk exam email path works, with history and audit.* End to end (`tests/e2e/applications.spec.ts`, 10 tests, on the stand-in with the 200 samples, emails captured): tabs, search, a filter, no-match, pages and page size; 25 applications scheduled in three batches with the pace wait, the progress bar and the summary, one `exam_schedule` email each with the PDF attached, and the profile showing date, place and "পাঠানো হয়েছে"; the profile's card and sections, a note saved and in the history, the registration email sent again and logged; cancel (reason required) with the email, then restore; delete refused with a wrong number, done with the right one; CSV of the selected rows (BOM, labels, one line each, no token); the email log and its filters; an admin can schedule and restore but has no export or delete; an examiner sees the list and a profile with no action, no history, and "অনুমতি নেই" on the email log; at 375 the list is cards and the next action comes first, nothing overflows.

**Checks**: lint and typecheck clean; unit, component and database tests 1047/1047 (new: 24 unit for the filter, CSV, WhatsApp, email kinds and initials; 25 database for the functions' filters, tabs, Dhaka dates, RLS and rights; the pinned grants list updated with the six new functions, each refused to `anon`); content check passes; build: every public route static; `check:share` and `check:seo` pass; perf:js unchanged: `/` 148.5 / 150 KiB, `/apply` 186.9 / 190 KiB, `/pledges` 146.7 / 150 KiB (no public page changed); end to end `applications.spec` 10/10, then `admin.spec` 11/11 and `apply.spec` 5/5 on the same build. Local Lighthouse: CLS 0 on all seven public pages; TBT again not usable on this computer (`/pledges`, unchanged, 3.6 s); CI is the verdict. CI passed on 44d22e4 (run 49171600378: lint, typecheck, tests, build, check:share, check:seo, Lighthouse assertions on the seven public pages, perf:js, audit).

**Screens** (git-ignored, made-up data): `F:\Mfqi Admission\mfqi-admission-client\preview\admin6\` — the list, a pending and a passed profile, and the email log at 1440 and 375 in light and dark; the selection bar, "all matching" and the schedule dialog at 1440 and 375.

**Decisions**: D4-1 to D4-15 in `DECISIONS.md`.

**New strings**: the new sections of `content/admin.json`, in `STRINGS.md` → Item 4.

**Owner's steps**: `docs/08-SETUP.md` → "Step 18": run the migration (dry run first), regenerate the types, and seven checks on Production with a test application of your own.

**Not proven here**
- Nothing ran against the real Supabase project; the migration ran only in PGlite. Real SMTP delivery and the hosting's hourly limit are not proven (emails were captured to files); the pace is the configured 20 a minute.
- Supabase Storage's signed URLs were tested only against the stand-in's imitation.
- Once, in an earlier run, the stand-in answered one of 25 `email_log` inserts with an error and the row was missing (the email itself was sent; the app logs such a failure). It did not happen again in the following runs; the stand-in now prints the cause if it does. In the real project the insert is a plain insert by the signed-in member.
- The sidebar already links to `/admin/exams` and `/admin/audit`, which Phase 7 builds; until then they answer 404.

## Item 5 · Phase 7, exam day, results, /status, dashboard, audit log

Branch `phase-7/results` (from `phase-6/applications`); draft pull request **#12** (base `phase-6/applications`). Plan: `docs/plans/phase-7.md` (written and checked against CLAUDE.md, DESIGN.md, docs/02, 05 and 06 before building).

**Built**
- **The exam-day screen** (`/admin/exams`, all three roles): a date picker (today's date first, else the newest), a line with how many are waiting, done and published, and one card per applicant (D5-1): present/absent, marks, full marks (default from settings), passed/failed, the class, the last date to enrol and a remark. Each card saves on its own, with a spinner and "সংরক্ষিত", and keeps what was typed when a save is refused (D5-15). "অনুপস্থিত" asks first, then sends the cancellation email. A published result is read-only (D5-2).
- **Publishing and bulk absent** (managers, on the exam-day screen, D5-4): "এই তারিখের সব ফলাফল প্রকাশ করুন" and "যারা আসেনি সবাইকে অনুপস্থিত চিহ্নিত করুন". They use the same batches of 10, mail pace, progress bar, summary and retry as Phase 6's scheduling, now one shared runner (`batch-run.tsx`). Each family gets its result email with the result sheet PDF.
- **Enrolment** (managers, on the profile, D5-3): "ভর্তি নিশ্চিত করুন" with দাখেলা নং (required) and রশিদ ও বহি নং; the "admission confirmed" email is a checkbox. The profile's "next action" now leads to the exam day or to enrolment.
- **The family's `/status`** (static; Bengali): registration number plus mobile; Turnstile (action "status", loaded on the first touch of the form), honeypot, 3 seconds, 15 checks per IP per 10 minutes (D5-12). One message for a wrong pair. The answer shows the name, the status badge with its icon, one plain sentence for that status, the five steps of docs/02 with a word for each state, the details, the application PDF, and the result PDF and marks only after publication. `noindex` (D5-11). The success page now links to it with the number filled in.
- **The dashboard** (`/admin`): the cards row (total and one per department, with "তালিকা দেখুন"), the per-department bars with percentages, the status overview (colored dot, count, percentage), nine tiles ("this week" against last week), then five charts loaded late with `next/dynamic` (weekly applications, exam results per department, current status as one stacked bar, home division, the funnel). Each chart has a legend, a tooltip and "টেবিল আকারে দেখুন" (D5-6 to D5-8). Then today's exams, recent activity (super admin) and "সাম্প্রতিক আবেদন" (cards on phones). Nothing from the reference plugin; no payments, coupons, billing, IP addresses, birthdays or referral sources.
- **The audit log** (`/admin/audit`, super admin): filters for person, action and dates; 50 a page; Bengali actions and details (D5-14); the read-only note; a deleted application shows its number. Viewing it is itself logged.
- **Database**: migration `20261216090000_results_dashboard.sql`, three security-invoker functions (`admin_dashboard`, `admin_exam_dates`, `admin_audit_log`), granted to `authenticated` only; no table, policy or table grant changed.

**Done condition** (docs/07): *the whole path from application to enrolment works for each role, and the family sees each step on /status.* End to end (`tests/e2e/results.spec.ts`, 6 tests, on the stand-in with 200 samples and 4 exam-today applications, emails captured):
- **The examiner** enters a pass and a fail and marks one absent, and sees no bulk buttons.
- **The family:** a wrong pair gets one message; before publication there are no marks.
- **The admin** publishes the date (result emails with the sheet) and confirms an enrolment.
- **The family after publication** sees the result, the class and the result sheet.
- **The super admin** sees the dashboard, every chart's table view, recent activity and the audit log.
- **The success page** links to `/status`.

`apply.spec` was run again after the Turnstile change (5 tests); the Phase 5 and 6 specs passed on this branch's build. All 11 of the last run passed.

**Checks**
- Lint and typecheck clean; content check passes.
- Unit, component and database tests: 1068/1068. New tests cover the three functions (filters, Dhaka weeks, RLS: the audit only for the super admin), the timeline, and the status-check limit. The pinned grants list gained the three functions, each refused to `anon`. The pinned budget list gained `/status`.
- Build: every public route static, `/status` included.
- `npm run perf:js` passes.

| Page | JavaScript, brotli | Budget |
|---|---|---|
| `/status` | 172.1 KiB | 190 KiB, proposed (D5-13) |
| `/apply` | 186.8 KiB | 190 KiB |
| Home pages | 148.5 KiB | 150 KiB |
| Sub-pages | 146.7 KiB | 150 KiB |

`/status` first measured 199.8 KiB, because Cloudflare's script loaded at once; the box sits in the first screen. The cause was fixed (load on first touch), not the budget raised.

Lighthouse on this computer (one run each): `/status` LCP 1.0 s, CLS 0, Performance 71, against `/pledges` 73 on the same run. TBT on this computer is not reliable (benchmark index about 600); compare pages with each other here and trust Lighthouse CI for absolute numbers. `/status` is now in `lighthouserc.json`.

**Screens** (git-ignored, made-up data): `F:\Mfqi Admission\mfqi-admission-client\preview\admin7\`, with these shots:
- the dashboard, exam day, audit log and `/status` at 1440 and 375, light and dark;
- a chart's table view;
- the publish dialog;
- the family's answer at 375, light and dark.

Fixed on the way, after looking at them:
- the funnel and division bars did not draw;
- department names overlapped under the chart;
- the exam card was too tall on a phone;
- a bulk button ran past its card on a phone.

**Decisions**: D5-1 to D5-15 in `DECISIONS.md`.

**New strings**: `STRINGS.md` → Item 5, which covers the new `content/admin.json` sections and `content/pages/status.json`.

**Owner's steps**: `docs/08-SETUP.md` → "Step 19":
1. Run the migration (dry run first).
2. Regenerate the types.
3. Turnstile action "status".
4. The Vercel firewall rule for `/status`.
5. Eight checks on Production with a test application of your own.

**Not proven here**
- Nothing ran against the real Supabase project; the migration ran only in PGlite.
- Real email delivery is not proven (emails were captured to files).
- Real Turnstile is not proven: Cloudflare's always-pass test key was used.
- The per-IP limit on `/status` is covered by a unit test only; behind Vercel the IP comes from its header, which the stand-in cannot imitate.
- The Vercel firewall rule is a written step, not tested.
- Lighthouse's absolute TBT numbers here are not trustworthy (see Checks); Lighthouse CI on the pull request is the measure.

**CI** (run 49190984437, commit 78b1d8b): passed in 5 min 24 s. Lint, typecheck, the 1068 tests, the build and Lighthouse CI all passed; Lighthouse checked the budget on 8 pages, `/status` included, 3 runs each. `perf:js` passed (`/status` 172.1 KiB of 190). The Vercel preview deployed.

## Item 6 · The multi-page site

Branch `site/pages` (from `phase-7/results`); draft pull request **#13** (base `phase-7/results`). Plan: `docs/plans/site-pages.md`, approved 2026-12-15 with defaults 1, 2, 4 and 5 (3 dropped).

**Built**
- **Eight pages, each in Bengali, English and Arabic (24 addresses):** Home, About, Departments, Achievements, Media, Gallery, Admission and Contact. Every section of the old one-page site is on exactly one page, as it was (components, spacing, scroll entrance). New are only:
  - the light page header (breadcrumb, H1, one intro line);
  - the home page's seven glimpses, each with a "see more" button, carrying the old `#` addresses so old links still land in the right place (default 1);
  - the new sections.
- **The home page is now** hero, news strip and one glimpse per page: 9,892px tall on a phone instead of 46,381px.
- **The header's eight links, the footer's quick links and the hero buttons** go to the pages and mark the current page (`aria-current`). The language menu opens the same page in the other language.
- **Each page has its own** title, description, canonical, hreflang and share tags, and is in the sitemap (24 entries plus the four admission pages). Structured data stays on the three home pages only.
- **New sections:**
  - Real content, in three languages: the five admission steps on `/admission` (Bengali from `content/pages/apply.json`), the year-by-year list on `/achievements` ("সাল উল্লেখ নেই" for the card without a year, default 2), the state receptions card on its own.
  - Sample sections, each with a visible "নমুনা" mark and dashed box, and no invented fact: history, teachers, campus (About); department details, daily routine (Departments); news and notices (Media); albums (Gallery); admission calendar, residential facilities (Admission); office hours (Contact).
  - The samples show locally and on Vercel Preview and are left out of the Production build (`VERCEL_ENV=production`; `src/lib/sample-gate.ts`). `docs/08-SETUP.md` Step 20 confirms how Vercel's "Promote to Production" and Instant Rollback behave, and gives the one check after either.
  - What the madrasa must supply: `docs/10-OPEN-ITEMS.md` I-22 to I-31, plus I-32 (approval of the new words).
- **Found and fixed on the way** (each in `DECISIONS.md`):
  - Every public page downloaded the Anek Bangla font twice (about 195 KiB) and the Bengali and English pages preloaded the Arabic text font (92 KiB), since before this branch (D6-16). One declaration now; new `npm run check:fonts` in CI.
  - `/contact` loaded Google Maps' scripts (about 440 KiB) for every visitor. The map now loads when its new button is pressed (D6-18).
  - `/media`'s first pictures were lazy on its first screen: LCP 3.5–4.2 s became 1.4 s (D6-15).

**Checks**
- Lint and typecheck clean. Unit, component and database tests: **1108/1108**.
- Build: all 24 site pages static. `check:share`, `check:seo` (one H1, title, description, canonical and hreflang on each page; JSON-LD on the home pages only), `check:fonts`, and the new `check:old-site` (every old-site string and winner card on the eight pages of each language: bn 524 pieces, en 501, ar 501; allowances with reasons, D6-17) all pass.
- `perf:js` (brotli, budget 150 KiB each):

| Pages (×3 languages) | JavaScript |
|---|---|
| Home | 147.2 KiB |
| About, Departments, Achievements, Media, Admission | 147.1 KiB |
| Gallery (the lightbox) | 147.5 KiB |
| Contact (the WhatsApp form) | 147.9 KiB |

- Lighthouse on this computer, calibrated (`cpuSlowdownMultiplier` 1.0; TBT here is noise, see the memory note in DECISIONS D6-14). LCP, CLS 0 on all:

| Page | LCP (bn / en / ar) |
|---|---|
| Home | 1.54 / about 1.6 / 1.62 s (five runs) |
| About, Departments | 1.1–1.5 s |
| Achievements | about 1.1 s |
| Media | 1.40 / 1.39 / 1.39 s |
| Gallery | **2.07 / 2.09 / 2.24 s, over the 2.0 s budget here** |
| Admission | 0.93 / 0.96 / 1.09 s |
| Contact | 0.96 / 0.95 / 1.10 s |

  Gallery's first picture is the page's LCP. It is loaded at once with high priority and is already AVIF; it is 46 KiB at the owner's quality 90 for the gallery (D2C). **Lighthouse CI passed `/gallery`** within the 2.0 s budget (below): the local figure comes from this computer's slower simulation. Nothing was changed for it, and the budget was not touched.
- Browser QA (axe and Playwright, all 24 pages at 375 and 1366, light and dark): 96 page views, **0 axe violations** (WCAG 2.1 A and AA), no horizontal overflow, no clipped text, one H1 each, no console errors, the current page marked in the header, each language menu opening the same page in the other language. The 13 old one-page addresses (`/#founder`, `/en#press` …) land on the right home glimpse in all three languages. `/contact` makes no Google request before its map button is pressed, and 7 after.
- Screens: `F:\Mfqi Admission\mfqi-admission-client\preview\site-pages\` (each page light at 375 and 1366 in the three languages, and the Bengali pages dark at both widths, full length).

**Decisions**: D6-1 to D6-18 in `DECISIONS.md`. **New strings**: `STRINGS.md` → Item 6 (all unreviewed). **Owner's steps**: `docs/08-SETUP.md` Step 20 (nothing to set; five checks on Production after the merge).

**For the owner to decide**
- Winner card 7's old tag "মালয়েশিয়া বাছাই" has not been shown since Phase 2B (D6-17).
- `/apply` and `/status` still preload the Arabic text font (D6-16; Phase 8 looks at it).

**Not proven here**: the Production build without the sample sections (proven only by the gate's unit test, which runs it with `VERCEL_ENV` empty, `preview` and `production`); Vercel's behaviour on promotion (documentation only; the check after it is in Step 20).

**CI** (run 49511750199, commit 2dbcbfe): **passed** in 7 min 18 s. Lint, typecheck, the 1108 tests, the build (all 24 site pages static), `check:share`, `check:seo`, `check:old-site` and `check:fonts` all passed. Lighthouse CI asserted the budget on 15 pages (the three home pages, the seven Bengali site pages, `/apply`, `/pledges`, `/terms`, `/privacy`, `/status`), 3 runs each: all passed, `/gallery` included. `perf:js`: 147.1–147.9 KiB on the site pages. The Vercel preview deployed.

## Item 7 · Phase 8, pre-launch

Branch `phase-8/pre-launch` (from `site/pages`); draft pull request **#14** (base `site/pages`). Everything was proven on this computer against the local stand-in (`tests/e2e/supabase-stand-in.ts`: the real migrations in PGlite, the real grants and RLS); nothing was run against the real project. The owner's steps to go live are one ordered list in **`docs/review/GO-LIVE.md`**.

**Built**
- **The Content Security Policy** (`src/lib/security/csp.ts`, sent from `next.config.ts`; `tests/unit/csp.test.ts`). One static policy for the public pages and one for `/admin`. Only this site's scripts plus Turnstile; frames only Turnstile and, on the public pages, the Google map; images only this site plus, on the admin, the Supabase project's signed photo URLs; forms only to this site plus, on the public pages, WhatsApp; no plugins, no `<base>` change, never framed; no `eval` outside development. Static on `/admin` too, not nonce-based as `docs/06-SECURITY.md` planned: Next.js cannot give a nonce to partial prerendering's prebuilt shells (D8-1; the doc is updated).
  - **It breaks nothing:** Turnstile ticks on `/apply`, `/status` and the staff sign-in (every form and sign-in test passed, each needing its token); the map appears on `/contact` after its button (`final-qa`, item 6); the videos are links with local thumbnails. The new a11y test fails on any CSP report in the browser console: none on any admission, sign-in or admin screen.
- **`npm run check:prelaunch`** (`scripts/check-prelaunch.ts`): the HTTP checks 1, 2, 9 and 10, read-only, with the public key only, so the owner runs the same script against the real project (GO-LIVE G7).
- **`npm run check:secrets`** (`scripts/check-secrets.ts`, now in CI after the build): no secret-key prefix or secret value in any file the browser downloads. A planted secret made it fail.
- **`tests/e2e/a11y.spec.ts`**: axe (WCAG 2.1 AA) and a keyboard pass (focus moves on, never lands on a hidden element, always shows a ring) on `/apply`, the success page, `/status`, `/pledges`, `/terms`, `/privacy`, the 404, the sign-in, forgot-password and authenticator-setup screens, and every admin screen (dashboard, applications, a profile, exam day, settings, users, emails, audit, account), at 1440 light and 375 dark.
- **`tests/e2e/status-limit.spec.ts`**: check 6's limit in a browser.
- **Found and fixed:** the admin's user menu was named without the name it shows (axe, WCAG 2.5.3; D8-4). The scroll-entrance test misread a fade paused off screen as hidden; it is corrected without loosening (D8-3).

**The pre-launch checks of `docs/06-SECURITY.md`**

| # | Check | Proof here | Result |
|---|---|---|---|
| 1 | No table data with the publishable key | `check:prelaunch` against the stand-in: `applications`, `audit_log`, `staff`, `email_log`, `settings` each HTTP 403, 0 rows; `tests/db/grants-rls.test.ts` (no grant to `anon`) | ✓ |
| 2 | `submit_application` not callable with the publishable key | `tests/db/grants-rls.test.ts`: only `service_role` may execute it, and a call as `anon` is refused | ✓ in the database; over HTTP only on the real project (the stand-in calls public functions as the service role, so its 400 proves nothing) |
| 3 | Examiner cannot schedule, publish, cancel, edit a name or read the logs | `tests/db/roles.test.ts` (examiner); e2e `applications.spec` "an examiner reads the list and a profile, and changes nothing", `results.spec` "no bulk buttons" | ✓ |
| 4 | Admin cannot read the audit log, delete, change a role or switch MFA | `tests/db/roles.test.ts` (admin); e2e `applications.spec` "an admin schedules and contacts, but cannot export or delete" | ✓ |
| 5 | The audit log refuses update, delete and truncate | `tests/db/audit-log.test.ts` | ✓ |
| 6 | Wrong mobile → the general message; 16th try in 10 minutes refused | e2e `results.spec` "a wrong pair gets one message"; new `status-limit.spec`: 15 general answers, the 16th refused | ✓ (the app's own limit; on Vercel each running copy counts alone, so the firewall rule of GO-LIVE F2 is the real limit) |
| 7 | No result on `/status` or by PDF before publishing | `tests/db/public-functions.test.ts` "hides a saved result until it is published"; e2e `results.spec` (no marks, no result-sheet link), `apply.spec` (`/api/pdf/result/<token>` → 404) | ✓ |
| 8 | No secret in the client bundle | `check:secrets` on the build: 49 files, none | ✓ (and in CI) |
| 9 | Security headers on `/` and `/admin/login` | `curl -I` and `check:prelaunch`: all six headers (CSP included) on `/`, `/apply`, `/admin/login`; `/admin/login` `private, no-store` and `noindex` | ✓ |
| 10 | The photo bucket lists and serves nothing without a signed URL | The migration makes `applicant-photos` private with no policy; the stand-in keeps photos in memory without Storage's rules | **Only on the real project** (`check:prelaunch`, GO-LIVE G7) |
| 11 | A disabled user's open session stops on the next click | e2e `admin.spec` "a disabled member is out at once" | ✓ |
| 12 | `npm audit` clean at high | `npm audit --audit-level=high`: 0 vulnerabilities; already a CI step | ✓ |

**The end-to-end workflow for each role** (Playwright against the stand-in, with the CSP): the full suite, **100 passed** on the first run. The other 4 were the scroll-entrance misreading (D8-3); after the correction all 24 "motion on" tests pass. The suite covers the family (apply, success page, PDF, emails, `/status` before and after results), the examiner (marks, absent, nothing else), the admin (scheduling in batches, contacting, publishing, enrolment, cancel and restore, no export or delete) and the super admin (first sign-in with the authenticator, users, settings, registration switch, delete with its audit row, CSV, dashboard, audit log, disabled member, idle timeout, password reset). After the user-menu fix: `admin.spec` 11/11 and `a11y.spec` 4/4 on the rebuilt site.

**Lighthouse, all 29 public pages** (local, mobile, one run each; `docs/00-PERFORMANCE.md` → this computer's TBT is noise, and `/pledges` itself scored 94 here):
- CLS 0–0.002 everywhere.
- LCP 0.93–1.62 s on 27 pages; `/gallery` 2.03 s and `/ar/gallery` 2.08 s locally. These are the same figures as before the CSP (item 6). Lighthouse CI on GitHub passed `/gallery` within 2.0 s; `/en/gallery` and `/ar/gallery` are not in CI's list, so Production's PageSpeed (GO-LIVE G9) should include `/ar/gallery`.
- JavaScript unchanged by this branch (147.1–147.9 KiB on the site pages).

**Checks:** lint and typecheck clean; unit, component and database tests **1115/1115** (one earlier run, made while Lighthouse had just loaded the computer, had one failure that did not repeat). **CI** (run 49521901248, commit 77bdde4): **passed** in 8 min 27 s: lint, typecheck, the tests, the build, every content and font check, the new `check:secrets` (49 files, no secret), `npm audit`, Lighthouse CI on its 15 pages with the CSP in place (3 runs each, all within the budget), and `perf:js`. The Vercel preview deployed.

**Only on the real project** (each is a step of `GO-LIVE.md`):
- Checks 2 and 10 over HTTP: `npm run check:prelaunch` with the project's URL and publishable key (G7).
- Supabase Auth itself: sign-ups off, the password rule, captcha on the sign-in, TOTP, the email templates and the session limits (B1–B7). The stand-in imitates them; only the real dashboard sets them.
- Email delivery from `admission@mfqi.org`, SPF, DKIM and DMARC, and the hourly sending limit (A4, A5, G3).
- The Vercel firewall rules (F1, F2) and the real per-IP address on Vercel.
- The CSP and Turnstile with the real keys and the real domain (D8 on the preview, then G2–G5).
- HSTS and the headers as Vercel serves them on `https://mfqi.org` (G7).
- Speed on a real phone over mobile data, and PageSpeed on Production (G9, G11).

## Finding after Phase 8: a fresh sign-in is ended at once by an old idle mark (2026-12-15, 20:40)

**Seen:** the owner restarted the demo with `start-demo.ps1` at 20:26 and could not sign in. The password was accepted, Turnstile showed Success, and he was back on the sign-in page. The script's own sign-in step failed the same way.

**Not the cause:** in the stand-in, the demo account signs in with its password (in the git-ignored DEMO.md), `my_access` gives `super_admin`, active, and `settings.mfa_required` is `false`. Both logs were clean.

**Cause (the app's code, `src/proxy.ts`):** the 1-hour idle limit is kept in the cookie `mfqi_admin_seen` (path `/admin`, no expiry, so it lasts while the browser is open).
1. While nobody is signed in, the proxy returns before it reads or clears that cookie.
2. Signing in (`signIn` in `src/actions/admin/auth.ts`) does not reset it, and neither does `signOut`.
3. A browser holding an idle mark more than an hour old therefore sends it with the first `/admin` request after a fresh sign-in. The proxy reads the gap as an idle session, signs the new session out and sends the member to `/admin/login?reason=expired`.

The demo's Chrome profile still held this afternoon's mark (16:48, 233 minutes old).

The mark is cleared with `response.cookies.delete(SEEN_COOKIE)`, which sets no `Path`. On a request for `/admin` itself, the browser most likely files that deletion under `/`, not `/admin`. The old mark would then survive, and every retry would fail the same way. This was not tested tonight.

**On the real site:** a staff member who signs out, or whose session ends any way other than the idle check, and who signs in again in the same open browser more than an hour after their last admin click, is put out at once. Closing the browser clears the mark.

**Fix for tonight (no rebuild):** the demo window's cookies were cleared and the demo account signed in again (all 18 tabs loaded, the admin tabs signed in). `preview/owner-review/demo/open-window.mjs` now clears the demo profile's cookies before signing in, and reuses the open Chrome if it is running. That script is outside git, in the ignored `preview/` folder.

**Fix proposed for the code (not made; it needs its own test and review):**
- In `src/proxy.ts`, clear `mfqi_admin_seen` whenever there is no session, and set it again on a fresh sign-in.
- Always clear it with an explicit `path: "/admin"` (for example `response.cookies.set(SEEN_COOKIE, "", { ...SESSION_COOKIE_OPTIONS, path: "/admin", maxAge: 0 })`).
- Add an e2e test: sign out, set an old mark, sign in, and expect to reach `/admin`.
