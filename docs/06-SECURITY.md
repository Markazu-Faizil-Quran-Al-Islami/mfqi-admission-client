# 06 · Security

The system holds children's names, dates of birth, home addresses, family phone numbers and photos. A leak harms real families and the madrasa's name. These rules outrank speed and convenience.

## What is collected, and what never is

- Only the fields of `content/form.json`. The only file upload is the passport-size photo (JPEG, resized in the browser, checked again on the server: JPEG magic bytes, ≤ 400 KB, re-encoded size limits).
- Never add a field for NID, passport, bank, card or payment details, or a free "documents" upload.
- No applicant login and no applicant password: a family proves itself with registration number + mobile on `/status`, and with the 64-character access token in its emails.

## Public forms and routes

| Risk | Control |
|---|---|
| Bots and spam | Turnstile verified on the server (hostname and action checked), honeypot `website`, minimum 3 seconds fill time, per-IP limit (apply 6 per 10 min, status 15 per 10 min) |
| Bad input | One Zod schema on the server with length limits; the database repeats the important checks (mobile format, lengths, both pledges true) |
| Forged fields | `submit_application()` inserts only the form's columns; `status`, marks and the registration number cannot be set from outside (tested) |
| Guessing other people's data | `/status` needs registration number **and** the mobile; one generic message for any wrong pair; rate limit; results hidden until published. PDFs open only by the 64-character token |
| Duplicates | Unique index per student per session |
| Registration closed | Checked inside the database function, not only in the page |
| Cross-site requests | Server Actions (origin-checked by Next.js); no cookie-based public API |

The per-IP limit: Vercel Firewall rule on POST requests (set in the dashboard, `08-SETUP.md`), plus an in-memory limiter in the action as a second layer. No personal data in the limiter's keys beyond the IP.

## Secrets

- `SUPABASE_SECRET_KEY`, `SMTP_PASSWORD`, `TURNSTILE_SECRET_KEY`: only in files that import `"server-only"`; set in Vercel's Production environment; never in `NEXT_PUBLIC_*`, never logged, never in an error message, never committed.
- `.env.local` is git-ignored. The committed secret-scanning hook (`08-SETUP.md`, step 5) checks every commit.
- Logs never contain an applicant's name, phone, email, address or note. Log the registration number or the row id.

## Staff access

- Supabase Auth, public sign-up **off**, invitation only by the super admin.
- Password: at least 12 characters with upper, lower, digit and symbol (Supabase setting). Sign-in protected by Turnstile (Supabase captcha setting).
- **MFA (authenticator app):** required while `settings.mfa_required` is on (the default). Only the super admin can switch it, and the switch is logged.
- Every admin page and every Server Action calls `requireStaff(permission)`: valid session, active `staff` row, role allowed, `aal2` when required. `proxy.ts` is the first check, never the only one.
- The database enforces the same roles through RLS and triggers (`05-DATABASE.md`), so a bug in the app cannot let an examiner cancel an application or an admin read the audit log.
- A removed or disabled user loses access at once: `requireStaff` checks `is_active` on every request, and their Auth account is banned (disabled) or deleted (removed) with the secret key, so their sessions can no longer be refreshed. (`auth.admin.signOut` needs the user's own token, which the server does not hold.)
- Sessions end after 8 hours, and after 1 hour without activity (Supabase setting on a paid plan; until then enforced by the app: `requireStaff` counts 8 hours from the sign-in time in the token, and `proxy.ts` ends a session whose last admin request was more than an hour ago, from an httpOnly cookie it renews on each request).

## Accountability (owner decision D-8)

- Every change to an application, every status step, every deletion, every user and settings change is written to `audit_log` by database triggers, so it is recorded even if the app forgets.
- Views of the list, an application and the audit log, exports, emails, WhatsApp clicks and PDF downloads by staff are written through `log_event()`.
- The log is add-only for every role and has no delete button anywhere. Only the super admin reads it.
- A deleted application leaves its `application_deleted` row with the registration number and the person who deleted it.

## Headers and browser policy

- `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `Strict-Transport-Security` (`setup/next.config.ts.txt`).
- Content Security Policy (Phase 8; `src/lib/security/csp.ts`, sent from `next.config.ts`): a static one for the public pages (self, Turnstile's `challenges.cloudflare.com`, the Google map's frame on `/contact`, WhatsApp as a form target) and a static one for `/admin` (self, Turnstile, the Supabase project's signed photo URLs). The browser never calls Supabase itself, so no Supabase address is needed for scripts or connections. A nonce-based policy for `/admin` was planned, but Next.js cannot give a nonce to the prerendered shells of partial prerendering, which this project uses (`docs/review/DECISIONS.md` D8-1).
- Admin pages, PDF responses and signed photo URLs: `Cache-Control: private, no-store`. `robots.ts` disallows `/admin` and `/api`; admin pages also send `noindex`.

## Photos

Private bucket, no public URL. Shown to staff through signed URLs that last 60 seconds, created on the server after `requireStaff`. Object names are random (`<yy>/<uuid>.jpg`), never the student's name or registration number. Deleting an application deletes its photo.

## Email and WhatsApp

- Emails go only to the address in the application. Every value placed in an email is HTML-escaped.
- SPF, DKIM and DMARC for the sending domain are set in Cloudflare DNS before launch (`09-LAUNCH-CHECKLIST.md`), or the emails land in spam.
- WhatsApp links are built on the server from stored numbers; the number is validated to `01XXXXXXXXX` before `88` is added.

## Dependencies

`npm audit --audit-level=high` in CI. Dependabot alerts and security updates on. No new package without a reason written in the pull request.

## Pre-launch checks (Phase 8)

| # | Check | How |
|---|---|---|
| 1 | With the publishable key and no session, reading `applications`, `audit_log`, `staff`, `email_log`, `settings` returns no data | curl against the REST endpoint |
| 2 | `submit_application` cannot be called with the publishable key | curl → 401/404 |
| 3 | An examiner cannot schedule, publish, cancel, edit a name, or read the logs | `tests/db/` + a signed-in e2e test |
| 4 | An admin cannot read the audit log, delete an application, change a role, or switch MFA | same |
| 5 | The audit log refuses update, delete and truncate | `tests/db/` |
| 6 | `/status` with a right number and a wrong mobile gives the generic message; 16th try in 10 minutes is refused | e2e |
| 7 | A result is not visible on `/status` or by PDF token before publishing | e2e |
| 8 | No secret in the client bundle | search the build output for the key prefixes |
| 9 | Security headers present on `/` and `/admin/login` | curl -I |
| 10 | The photo bucket lists nothing and serves nothing without a signed URL | curl |
| 11 | A disabled user's open session stops working on the next click | e2e |
| 12 | `npm audit` clean at high | CI |
