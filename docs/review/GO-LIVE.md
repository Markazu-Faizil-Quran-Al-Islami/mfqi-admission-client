# Going live: the owner's steps, in order

Everything here is done by the owner. Claude ran nothing against the real Supabase project, Vercel, Cloudflare or DNS. Every step below was tested only against the local stand-in (`docs/review/REPORT.md`).

Gathered from `docs/08-SETUP.md` Steps 10–20 and `docs/09-LAUNCH-CHECKLIST.md`, put in one order. Where this file and a step disagree, the step has the detail: each line names it.

**Words used below**

- **Terminal:** a terminal in the project folder (`F:\Mfqi Admission\mfqi-admission-client`), signed in to Supabase once with `npx supabase login` and linked with `npx supabase link --project-ref YOUR_PROJECT_REF`.
- **SQL Editor:** Supabase → the project → SQL Editor → New query → paste → Run.
- **Vercel variables:** Vercel → the project → Settings → Environment Variables → Add (choose Production, Preview, or both, as each line says) → Save. A change takes effect at the next deploy.
- **Redeploy:** Vercel → the project → Deployments → the top deployment marked Production → ⋯ → Redeploy → untick "Use existing Build Cache" → Redeploy → wait for Ready.
- **Merge:** GitHub → the pull request → "Ready for review" → **"Create a merge commit"** (not squash: the pull requests are stacked, each on the one before, and a squash makes the next one show the earlier changes again).

---

## A. Before any merge (one time)

1. **Accounts.** Supabase, Vercel, Cloudflare and GitHub belong to the account decided in D-6, each with a second owner (`09-LAUNCH-CHECKLIST.md` → Accounts).
2. **Backup.** Terminal: `npx supabase db dump -f backup-before-launch.sql`. Keep the file off the repository.
3. **Turnstile widgets** (Step 11). Cloudflare → Turnstile → Add widget, twice, mode Managed, hostname `mfqi.org` (and the Vercel preview domain while testing):
   - "Admission forms" → keys for `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`.
   - "Staff sign-in" → sitekey for `NEXT_PUBLIC_TURNSTILE_ADMIN_SITE_KEY`; its secret goes to Supabase (step B2).
4. **The sending mailbox** (Steps 12, 16.1). Hosting control panel → Email Accounts → create `admission@mfqi.org`. Note host, port, username, password and the **hourly sending limit** (ask the host).
5. **Email DNS** (Step 12). Cloudflare → mfqi.org → DNS → Add record, "DNS only": the host's SPF (TXT), its DKIM (TXT; cPanel → Email Deliverability shows both), and DMARC: TXT `_dmarc` = `v=DMARC1; p=none; rua=mailto:YOU@mfqi.org`.

## B. Supabase settings (one time; Steps 10 and 17.2)

1. **Authentication → Sign In / Providers:** "Allow new users to sign up" off; anonymous sign-ins off; Email on with "Confirm email" on; magic links and email OTP off; minimum password length 12 with lower case, upper case, digits and symbols.
2. **Authentication → Attack Protection → Enable Captcha protection:** on, provider Cloudflare Turnstile, secret = the "Staff sign-in" widget's secret. "Secure password change" stays off.
3. **Authentication → Multi-Factor:** TOTP on (verification and enrollment); phone off.
4. **Authentication → URL Configuration:** Site URL `https://mfqi.org`; Redirect URLs `https://mfqi.org/admin/**`.
5. **Authentication → Emails → SMTP Settings:** custom SMTP on, the mailbox of A4, sender name `মারকাযু ফয়জিল কুরআন`.
6. **Authentication → Emails → Templates:** "Invite user" and "Reset password", subject and body exactly as in Step 17.2 (the links must stay in that form).
7. **Authentication → Sessions** (paid plan only): time-box 8 hours, inactivity 1 hour. On the free plan the app enforces both itself.

## C. Vercel variables (one time; Steps 13, 15, 16.2, 17.3)

| Name | Production | Preview |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | the project URL | the project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | the publishable key | the publishable key |
| `SUPABASE_SECRET_KEY` | the secret key | **not set** |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | the "Admission forms" pair | the testing pair `1x00000000000000000000AA` / `1x0000000000000000000000000000000AA` |
| `NEXT_PUBLIC_TURNSTILE_ADMIN_SITE_KEY` | the "Staff sign-in" sitekey | `1x00000000000000000000AA` |
| `NEXT_PUBLIC_SITE_URL` | `https://mfqi.org` | not set |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD` | from A4 (465 → `SMTP_SECURE=true`; 587 → `false`) | not set |
| `MAIL_FROM` | `মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা <admission@mfqi.org>` | not set |
| `MAIL_REPLY_TO` | the office mailbox that reads replies | not set |
| `MAIL_MAX_PER_MINUTE` | hourly limit ÷ 60, rounded down, at most 20 | not set |
| `CONTENT_MODE` | `preview` until launch day (step H1) | `preview` |

Never set `MAIL_CAPTURE_DIR` on Vercel. Never put a secret in a file, a chat or a screenshot.

## D. The migrations and the merges, in this order

The pull requests are stacked: **#7 → #8 → #9 → #10 → #11 → #12 → site pages → Phase 8**. Merge them from the bottom (#7) up, one at a time. After each merge GitHub moves the next pull request onto `main` by itself; if it does not, open it → Edit (next to the title) → base `main`.

Each migration is run **before** the merge of its pull request, from that pull request's branch. In the terminal, before each one: `git fetch origin && git switch BRANCH && git pull`. Then `npx supabase db push --dry-run` must list exactly the file named; then `npx supabase db push`; then `npx supabase gen types typescript --linked > src/lib/supabase/database.types.ts` (if the file changes, commit and push it on that branch).

1. **#7 Phase 3, the admission form** (Step 15). Branch `phase-3/admission-form`; migration `20261213120000_departments_and_optional_class.sql`. Check in the SQL Editor (Step 15.1): six departments, ten classes under কিতাব বিভাগ. Merge #7.
2. **#8 Search** (no migration). Merge #8.
3. **#9 Phase 4, emails and PDFs** (Step 16; no migration). Merge #9.
4. **#10 Phase 5, staff sign-in and the admin** (Step 17). Branch `phase-5/staff-admin`; migration `20261214090000_staff_admin.sql`. Merge #10.
5. **#11 Phase 6, applications** (Step 18). Branch `phase-6/applications`; migration `20261215090000_applications_admin.sql`. Merge #11.
6. **#12 Phase 7, results and /status** (Step 19). Branch `phase-7/results`; migration `20261216090000_results_dashboard.sql`. Merge #12.
7. **The multi-page site** (Step 20; no migration). Merge it. No sample section shows on Production (Step 20 explains why and how to check).
8. **Phase 8, pre-launch** (no migration). It adds the Content Security Policy (`src/lib/security/csp.ts`; `DECISIONS.md` D8-1). Before the merge, on its Vercel preview: open `/apply`, `/contact` (press "মানচিত্র দেখুন": the map must appear) and `/admin/login`; in each, the browser console (F12 → Console) must show no line with "Content Security Policy", and the Turnstile box must tick. Merge it.

Vercel builds Production from `main` after each merge. Wait for **Ready** before the next migration.

## E. The first super admin (once, after D4 is deployed; Step 17.4)

1. Supabase → Authentication → Users → Invite user → your email.
2. SQL Editor:
   ```sql
   insert into public.staff (user_id, full_name, role)
   select id, 'YOUR FULL NAME', 'super_admin' from auth.users where email = 'YOU@EXAMPLE.COM';
   ```
3. Open the invitation email → set a password → scan the QR code with an authenticator app → enter its code.
4. Invite a second super admin from `/admin/users` (`09-LAUNCH-CHECKLIST.md`: at least two), then every staff member with their role.

## F. Vercel firewall (after D1 is deployed; Steps 13 and 19.3)

Vercel → the project → Firewall → Add rule:

1. "POST limit per IP": every POST, 20 per 60 seconds per IP. First in **Log** mode; after a day of clean logs switch it to **Deny (429)**.
2. "status limit": Request path equals `/status` and Method equals `POST`; Rate limit 15 per 600 seconds per IP; action Deny.

## G. Checks on Production, with one test application (after D8)

Do these in this order; each is described in full in its step.

1. `/admin/settings`: session `২০২৭`, the exam defaults, the departments and classes; open registration (Step 17.5).
2. Submit one application at `https://mfqi.org/apply` with a photo and an email address you read (Step 15.4).
3. The email arrives in the inbox, not spam, with the PDF; the PDF shows Bengali and Arabic; `/admin/emails` shows it `sent` (Step 16.3). Check Gmail "Show original": SPF pass, DKIM pass.
4. Schedule its exam from `/admin/applications`; the email arrives (Step 18.3).
5. As an examiner, enter marks; `/status` shows "processing"; publish as an admin; the result email arrives; `/status` shows the result; confirm admission; `/status` shows the দাখেলা নং (Step 19.4).
6. `/admin` dashboard and `/admin/audit` list every step with who did it.
7. The security checks of `docs/06-SECURITY.md` → "Pre-launch checks" that need the real project (`docs/review/REPORT.md`, item 7, "Only on the real project"). First the script, which only reads and uses only the public key. Terminal (PowerShell):
   ```powershell
   $env:SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"; $env:SUPABASE_PUBLISHABLE_KEY="the publishable key"; $env:SITE_URL="https://mfqi.org"; npm run check:prelaunch
   ```
   Every line must start with ✓. Then the rest of that list, by hand, as each line there says.
8. The eight menu links, the language menu, `sitemap.xml`, no "নমুনা" mark, an old `/#founder` link (Step 20).
9. Lighthouse on Production: PageSpeed Insights (`pagespeed.web.dev`) → `https://mfqi.org/`, `/apply`, `/status`, mobile: Performance at least 95.
10. Delete the test application as super admin (Step 18.3, check 7) and its photo (Step 15.5); reset the counter if it was the only one of the year (Step 15.5).
11. Print the application PDF and a result sheet on A4 for the office; try the form on a low-cost Android phone on mobile data.

## H. Launch day

1. Vercel variables → Production → `CONTENT_MODE` = `production` → Redeploy. (This needs every `reviewed` approval of `docs/review/STRINGS.md` and every item of `docs/10-OPEN-ITEMS.md`; the build stops otherwise.)
2. Old site: the `_redirects` file on Netlify (`docs/08-SETUP.md` → "Search", step 1).
3. `/admin/settings` → open registration.
4. Watch one real application from start to email.

## After launch

The first week: read `/admin/emails` daily for failed emails, and the Vercel firewall log (`09-LAUNCH-CHECKLIST.md` → After launch).
