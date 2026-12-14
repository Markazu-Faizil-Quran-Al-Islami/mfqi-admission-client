# 04 · Architecture

## Stack

| Layer | Tool | Notes |
|---|---|---|
| Framework | Next.js 16, App Router, TypeScript strict | Node.js 20.9 or newer. `proxy.ts` replaces `middleware.ts`. Cache Components and Partial Prefetching are on (`next.config.ts`) |
| UI | Tailwind CSS 4, shadcn/ui, Lucide icons | Tokens from `DESIGN.md`; `next-themes` for light and dark |
| Content | JSON files in `content/` + Zod schemas | See `03-CONTENT.md` |
| Forms | React Hook Form + Zod + Server Actions | One schema validates in the browser and on the server |
| Spam protection | Cloudflare Turnstile + honeypot + time check + per-IP limit | |
| Database, staff login, photos | Supabase: Postgres, Auth (password + TOTP), RLS, Storage | See `05-DATABASE.md` |
| Email | Nodemailer over the owner's hosting SMTP | Owner decision D-3. Sent from Server Actions on the Node.js runtime |
| PDF | pdfkit + bundled TTF fonts | Bengali shaping tested (`reference/pdf-bengali.ts.txt`) |
| Charts | Recharts through the shadcn `chart` component | Dashboard only, loaded late |
| WhatsApp | `wa.me` links | Owner decision D-2. No API |
| Hosting | Vercel | Preview link on every pull request |
| DNS | Cloudflare (DNS only, not proxied, for the Vercel domain) | |
| Tests | Vitest, Playwright, axe | |
| Code and CI | GitHub, Actions | |
| Package manager | npm | `package-lock.json` is committed |

## Folder structure

```text
mfqi-admission/
├─ assets/fonts/             ← TTF fonts for PDFs only (never served to a browser)
├─ content/                  ← all Bengali text (see 03-CONTENT.md)
├─ docs/                     ← these documents
├─ public/images/brand/      ← logo files (when supplied)
├─ scripts/
│  └─ check-content.ts       ← content gate
├─ supabase/migrations/      ← database schema (SQL)
├─ src/
│  ├─ app/
│  │  ├─ (site)/             ← 7 public pages + layout (ensureStatic = "navigation")
│  │  ├─ admin/              ← (sign-in)/ login, confirm, set-password, mfa;
│  │  │                         (protected)/ dashboard, applications, exams, emails,
│  │  │                         audit, users, settings, account
│  │  ├─ api/pdf/            ← application/[token], result/[token] route handlers
│  │  ├─ layout.tsx          ← fonts, metadata, theme provider
│  │  ├─ not-found.tsx
│  │  ├─ sitemap.ts
│  │  └─ robots.ts
│  ├─ components/
│  │  ├─ ui/                 ← shadcn components + Spinner, StatusBadge
│  │  ├─ layout/             ← public Header, Footer, MobileMenu, ThemeSwitch; admin Sidebar, TopBar
│  │  ├─ site/               ← Hero, Steps, StatusChecker, PledgeList
│  │  ├─ forms/              ← Field, FormSection (shared field parts)
│  │  ├─ apply/              ← AdmissionForm, its controls (RadioCards, MobileInput, DateOfBirth,
│  │  │                         PhotoPicker), TurnstileBox, the /apply intro, SuccessCard
│  │  ├─ admin/              ← tables, bulk bar, dialogs, exam-day sheet
│  │  └─ charts/             ← one component per dashboard chart
│  ├─ lib/
│  │  ├─ content/            ← JSON loader + Zod schemas
│  │  ├─ bn.ts               ← Bengali digits, dates, mobile numbers, week start
│  │  ├─ digits.ts           ← digit conversion with no imports (safe in the form's bundle)
│  │  ├─ public-config.ts    ← getPublicConfig() ("use cache", tag public-config)
│  │  ├─ supabase/           ← server.ts (staff session), secret.ts (secret key, server-only),
│  │  │                         browser.ts (sign-in only), database.types.ts (generated)
│  │  ├─ admin/              ← guard.ts (session, aal, role), permissions.ts, queries/, stats.ts, csv.ts
│  │  ├─ forms/              ← schema.ts (the one application schema, zod/mini), mobile.ts,
│  │  │                         turnstile.ts, limits.ts (server-only)
│  │  ├─ mail/               ← transport.ts (Nodemailer), templates.ts, send.ts (+ email_log)
│  │  ├─ pdf/                ← application.ts, result.ts, shared.ts
│  │  ├─ storage.ts          ← photo upload, signed URL, delete
│  │  └─ whatsapp.ts         ← wa.me link + templates
│  ├─ actions/               ← Server Actions: public (submit-application, check-status),
│  │                            admin (schedule-exam, mark-absent, save-result, publish-results,
│  │                            confirm-admission, cancel, restore, note, resend-email, delete,
│  │                            users, settings, departments)
│  └─ proxy.ts               ← /admin only: session check, CSP nonce
├─ tests/                    ← Vitest (unit, components, db) + Playwright (e2e); e2e/supabase-stand-in.ts
│                               answers the public calls from PGlite for the form's end-to-end test
│                               (tests only: no app code imports it)
├─ CLAUDE.md
├─ DESIGN.md
├─ .env.example
└─ next.config.ts
```

## Rendering and caching

Rules and reasons: `00-PERFORMANCE.md`. In short: `(site)` is static and enforced by `ensureStatic = "navigation"`; its only database read is the cached `getPublicConfig()`. `admin` is dynamic, never cached, behind `proxy.ts` (`matcher: ["/admin/:path*"]`). Server Actions and the PDF routes run only on demand.

## Two Supabase clients, two jobs

| Client | Key | Used by | Can do |
|---|---|---|---|
| `lib/supabase/secret.ts` | `SUPABASE_SECRET_KEY` (server-only) | Public actions, `getPublicConfig()`, PDF-by-token, Storage, inviting users | Only the four functions granted to `service_role` (`05-DATABASE.md`), insert into `email_log`, Storage, Auth admin API |
| `lib/supabase/server.ts` | The staff member's session cookie (`@supabase/ssr`) | Every admin page and action | Whatever RLS allows that staff member's role |

The secret key never reads or changes an application directly; staff work always runs as the staff member, so the database knows who did it and the audit log is truthful.

## Flows

### A family applies

1. The browser validates with the Zod schema (`src/lib/forms/schema.ts`, written with `zod/mini` to keep `/apply` inside its JavaScript budget), resizes the photo, gets a Turnstile token (the widget loads when its place nears the screen). The submit button stays disabled until the page has hydrated, and the form waits out the 3 seconds below before sending.
2. Server Action `submitApplication`:
   1. honeypot `website` filled, or sent under 3 seconds after the form appeared → pretend success, store nothing;
   2. per-IP limit (6 per 10 minutes): the address is held only in the server instance's memory for at most 10 minutes; it is never stored with an application, sent anywhere or written to a log;
   3. Zod validation → on failure return field errors;
   4. verify the Turnstile token with Cloudflare;
   5. upload the photo (if any) to the private bucket as `<yy>/<random uuid>.jpg`;
   6. `rpc("submit_application", { p })` with the secret key → the database checks that registration is open and the class is valid, gives the next registration number, inserts the row, logs it. On error delete the uploaded photo. `registration_closed`, `invalid_class`, `class_required` and the duplicate rule map to their Bengali messages;
   7. (Phase 4) `after()` (from `next/server`): build the application PDF, send the `registration` email, write `email_log`. The family does not wait for the email;
   8. return the registration number and the access token. The browser keeps the number in sessionStorage and opens `/apply/success?token=<access_token>`; the page is static, so it shows the number from the session, or asks the server for it by the token (`findApplication`, `application_by_token()`).
3. If the email fails, the application is still saved; the failure is in the email log and staff can resend.

### Bulk exam scheduling

1. The admin selects rows and fills date, time, place, note.
2. The browser sends the ids in batches of 10 to `scheduleExam`. Each call: checks the session and role; updates the eligible rows as the staff member (the trigger checks each status change and logs it); for each row builds the PDF and sends the email (4 at a time); sets `exam_notified_at` on success; writes `email_log`; returns counts.
3. The browser shows progress and a final summary; failed rows can be retried. Nothing runs in the background after the tab closes, and each request stays far below Vercel's time limit.

The hosting SMTP has an hourly limit (`10-OPEN-ITEMS.md`, I-6). `lib/mail/send.ts` holds `MAIL_MAX_PER_MINUTE`; the batch loop waits when it is reached and the dialog says so.

How it is built (Phase 6): the list, the profile and the email log read through security-invoker functions (`admin_applications`, `admin_application_rows`, `admin_application_ids`, `admin_email_log`, docs/05 → "Functions"), so one filter serves the page, "select all matching" and the CSV, and RLS still decides. The history is `application_history()` (managers). The browser keeps the pace (`MAIL_MAX_PER_MINUTE`, default 20) between batches of at most 10 and stays on the page until the summary. Photos are shown to staff through 60-second signed URLs made with the secret key, in a plain `<img>`, never through the shared image optimiser. Every list view, profile view, export, email, WhatsApp click and PDF opened is logged (`log_event`).

How it is built (Phase 7): the exam-day screen reads its dates from `admin_exam_dates()` and its rows from `admin_application_rows` with the `exam_date` filter; each card saves through `saveResult` (permission `results`), and the status trigger checks the move again. Publishing and "mark everyone absent" run in the browser in batches of 10 with the mail pace, through the same runner as Phase 6's scheduling (`components/admin/batch-run.tsx`); `publishResults` sets `result_published_at` and sends each family its result email with the result sheet. Enrolment (`confirmAdmission`, managers) sets `admitted`, দাখেলা নং and রশিদ নং. The dashboard is server-rendered from `admin_dashboard()`; only its five charts are a client island (Recharts), loaded with `next/dynamic` after the page, with a same-shaped skeleton. The audit log screen reads `admin_audit_log()` (super admin by RLS) and is itself logged (`view_audit`). `/status` is static: its form asks `checkStatus` (Zod, Turnstile with the action "status", honeypot, 3 seconds, 15 per IP per 10 minutes), which calls `application_status_lookup()` with the secret key; marks, class and the last date to enrol come only after publication, and the PDFs open by the access token.

### Result and enrolment

- `saveResult` (examiner or manager): marks, total, pass or fail, remark; for a pass the class and the last date to enrol. Status becomes `passed` or `failed`. Not visible to the family yet.
- `publishResults` (manager): sets `result_published_at`, sends the result email with the result sheet PDF. From then the status page shows the result.
- `markAbsent`: status `absent`, sends the cancellation email.
- `confirmAdmission` (manager): দাখেলা নং and রশিদ নং, status `admitted`, optional email.

### WhatsApp

`lib/whatsapp.ts` builds `https://wa.me/88<01XXXXXXXXX>?text=<encoded text>` from `content/messages.json`. The button is a normal link opening a new tab; an `onClick` also calls `logEvent("whatsapp_opened")`. The message is sent by the office from its own WhatsApp (phone or WhatsApp Web), so it arrives from the madrasa's number.

### PDFs

`GET /api/pdf/application/[token]` and `/api/pdf/result/[token]`: Node.js runtime, `Cache-Control: private, no-store`, `Content-Disposition: inline`. The token is the application's 64-character `access_token` (`application_by_token()` with the secret key). The result sheet is refused until `result_published_at` is set, unless the request carries a staff session. pdfkit is listed in `serverExternalPackages`, and `assets/fonts/**` in `outputFileTracingIncludes` for these routes and for the actions that attach PDFs (`setup/next.config.ts.txt`).

### Staff sign-in

Supabase Auth: email + password (+ Turnstile through Supabase's captcha setting) → TOTP code → session at `aal2`. `proxy.ts` refreshes the session and redirects to `/admin/login` when there is none; every page and action calls `requireStaff(permission)` again (`lib/admin/guard.ts`), which checks: session valid (`getClaims()`), `staff` row active, role allowed, and `aal2` when `settings.mfa_required` is on. Public sign-up is off; the super admin invites users from `/admin/users` (`auth.admin.inviteUserByEmail` with the secret key, then a `staff` row as the super admin).

How it is built (Phase 5): the admin uses the staff member's own session (`lib/supabase/server.ts`: the publishable key and httpOnly cookies), so RLS decides every read and change; the secret key is used only for the Auth admin API (invite, list, ban, delete). The policy helpers require `aal2` while `settings.mfa_required` is on, so a session that has only passed the password reads nothing (`private.aal_ok()`, migration `20261214090000_staff_admin.sql`); `public.my_access()` tells the sign-in screens who the person is before the code. The invitation and reset emails link to `/admin/auth/confirm?token_hash=…&type=invite|recovery`, which checks the one-time token (`verifyOtp`) and opens `/admin/set-password`; then the authenticator (`/admin/mfa/setup` the first time, `/admin/mfa` after). Session limits as docs/06 → "Staff access". Every settings change that the public pages read calls `updateTag("public-config")`, so `/apply` follows at once.

## Environment variables

`.env.example` lists them all. Server-only: `SUPABASE_SECRET_KEY`, `TURNSTILE_SECRET_KEY`, `SMTP_*`. Public: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `NEXT_PUBLIC_TURNSTILE_ADMIN_SITE_KEY`.

Without the Supabase variables (CI, a first local run, Preview) the public pages still build: `getPublicConfig()` returns "registration closed" and the madrasa's departments from `content/departments.sample.json`. `SUPABASE_SECRET_KEY` is set in Production only, and Preview keeps the Turnstile testing pair, so the form shows as closed on Preview (`08-SETUP.md`, Step 15). Without `SMTP_HOST` an email is logged as `skipped`; in development the terminal shows only its kind, never an applicant's details (CLAUDE.md §5). For local tests `MAIL_CAPTURE_DIR` writes each email to a folder instead of sending it (refused on Vercel).
