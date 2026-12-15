# 08 · Setup (one time)

Run everything in Git Bash, from the project folder. Values in CAPITALS (`PROJECT_FOLDER`, `GITHUB-OWNER`, `YOUR_PROJECT_REF`) are yours to replace.

Steps 1, 2, 7 and 8 were rehearsed on 2026-12-10 with Next.js 16.5.1: lint, type-check and build passed with the starter pack in place, and the five security headers answered on a local server. (The rehearsal build ran without the web fonts, because the test machine could not reach Google Fonts.)

## Step 0 — Tools

```bash
node -v      # 20.9 or newer
npm -v
git --version
gh --version # if missing: winget install GitHub.cli
claude --version
```

## Step 1 — Create the Next.js project

Make an empty folder for the project (for example `F:/MFQI/mfqi-admission`). The project is created in a temporary folder and moved in, so this also works if the folder already holds `.claude/`.

```bash
cd "PROJECT_FOLDER"
npx create-next-app@latest web-tmp --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --skip-install --disable-git --no-agent-feedback --yes
shopt -s dotglob
mv -n web-tmp/* .
shopt -u dotglob
rmdir web-tmp || ls -A web-tmp
npm pkg set name=mfqi-admission
npm install
```

If `rmdir` lists leftover files, a file of the same name was already in the folder; look at both before deleting `web-tmp`.

## Step 2 — Unpack the starter pack

Put `mfqi-admission-starter.zip` one level above the project folder, then:

```bash
[ -f CLAUDE.md ] && mv CLAUDE.md CLAUDE.old.md
unzip -o "../mfqi-admission-starter.zip" -d .
rm -f src/app/favicon.ico
```

This adds `CLAUDE.md`, `DESIGN.md`, `.env.example`, `.github/workflows/ci.yml`, `content/`, `docs/` and `assets/fonts/`. Run this step once only: running it again would overwrite later edits to `content/`.

## Step 3 — Packages

```bash
npm install @supabase/supabase-js @supabase/ssr zod react-hook-form @hookform/resolvers nodemailer pdfkit recharts next-themes @marsidev/react-turnstile server-only
npm install -D @types/nodemailer @types/pdfkit vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @playwright/test @axe-core/playwright @electric-sql/pglite @lhci/cli prettier prettier-plugin-tailwindcss tsx supabase
npx playwright install chromium
npm pkg set scripts.typecheck="next typegen && tsc --noEmit" scripts.test="vitest run" scripts.e2e="playwright test" scripts.format="prettier --write ."
```

## Step 4 — shadcn/ui

```bash
npx shadcn@latest init
npx shadcn@latest add button card input textarea select checkbox radio-group label dialog sheet table badge dropdown-menu tabs tooltip skeleton progress switch separator sonner chart
```

## Step 5 — Claude Code skills and tools

```bash
bash docs/setup/install-skills.sh
```

It is the same script as in the earlier projects: 16 skills (among them Impeccable, taste, web-design-guidelines, the Supabase skills) and the Playwright MCP server; it skips whatever is already installed. Then these three, one at a time (they hit GitHub's rate limit when run quickly; if one fails with 403, wait a few minutes and run it again):

```bash
npx claude-code-templates@latest --command testing/generate-tests
npx claude-code-templates@latest --hook security/secret-scanner
npx claude-code-templates@latest --setting environment/dependency-cooldown
```

**Windows:** the skills CLI cannot create the link from `.claude/skills` to `.agents/skills`, so it leaves the skills only in `.agents/skills`. Claude Code loads only `.claude/skills`. After installing, copy every skill that is missing across (`cp -r .agents/skills/<name> .claude/skills/`), then check with `ls .claude/skills` that every skill in `.agents/skills` is there.

**Awesome DESIGN.md** (plugin 1 of the pipeline pack) needs no install here: this project's own `DESIGN.md` is already in the root, written for the madrasa. Do not replace it with another brand's file.

## Step 6 — Environment file and .gitignore

```bash
cp .env.example .env.local
printf '\n!.env.example\n.claude/settings.local.json\nCLAUDE.old.md\n' >> .gitignore
```

Fill `.env.local` as the accounts are set up (steps 10 to 13). For local work the Turnstile testing pair in `.env.example` is enough.

## Step 7 — ESLint: skip skills and documents

Without this, ESLint also checks the scripts inside `.claude/skills/` and the lint step fails.

`eslint.config.mjs` — existing:

```js
    "next-env.d.ts",
  ]),
```

New:

```js
    "next-env.d.ts",
    // Claude Code skills and project documents are not app code:
    ".claude/**",
    ".agents/**",
    "docs/**",
  ]),
```

## Step 8 — next.config.ts: PDF fonts, security headers

`next.config.ts` — existing (as create-next-app 16.5.1 writes it):

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
```

New: the whole of `docs/setup/next.config.ts.txt`. It keeps every option above and adds `serverExternalPackages` for pdfkit, the font files for the PDF routes, and the security headers. If your file matches the "existing" block exactly:

```bash
cp docs/setup/next.config.ts.txt next.config.ts
```

If it differs (a newer Next.js version), keep your file and copy in only: `serverExternalPackages`, `outputFileTracingIncludes`, the `securityHeaders` block and the `headers()` function. `cacheComponents: true` and `partialPrefetching: true` must both stay on.

Check:

```bash
npm run lint
npm run typecheck
npm run build
npm run dev
```

## Step 9 — Git and GitHub

```bash
git init -b main
git add -A
git status          # .env.local must NOT be in the list
git commit -m "chore: Next.js scaffold, content, docs, CI"
gh auth login
gh repo create GITHUB-OWNER/mfqi-admission --private --source=. --remote=origin --push
```

Decide which account owns the repository before this step (`10-OPEN-ITEMS.md`, D-6). In the earlier projects an organization's repository had to be public to deploy on Vercel's free plan; check Vercel's current plan rules for the account you choose, and never make this repository public once it holds anything but code.

If the secret-scanner hook of step 5 created `.githooks/pre-commit`, turn it on once in every clone:

```bash
git config core.hooksPath .githooks
```

On GitHub, under Settings → Code security: secret scanning, push protection, Dependabot alerts and Dependabot security updates on.

## Step 10 — Supabase

Create the project in the dashboard first (region: Singapore or Mumbai, the closest to Dhaka), then:

```bash
npx supabase login
npx supabase init
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase migration new init_admission
cp docs/database/init_admission.sql supabase/migrations/*_init_admission.sql
npx supabase db push --dry-run   # must list only the init_admission file
npx supabase db push
npx supabase gen types typescript --linked > src/lib/supabase/database.types.ts
```

Then in the dashboard:

- **Table Editor:** the eight tables exist; `settings` has one row; **Storage** shows the private bucket `applicant-photos`.
- **Authentication → Sign In / Providers:** "Allow new users to sign up" **off**; anonymous sign-ins **off**; Email provider **on**, "Confirm email" **on**; magic links and email OTP **off**; minimum password length **12** with lowercase, uppercase, digits and symbols.
- **Authentication → Multi-Factor:** TOTP **enabled**; phone **off**.
- **Authentication → URL Configuration:** Site URL = the site's address; Redirect URLs = `https://YOUR-DOMAIN/admin/**` (and the Vercel preview domain while testing).
- **Authentication → Emails → SMTP Settings:** custom SMTP **on**, with the same hosting SMTP as step 12 (sender name `মারকাযু ফয়জিল কুরআন`), so invitation and password-reset emails come from the madrasa's address. The invitation and reset templates are in step 17.
- **Project Settings → API keys:** copy the project URL, the publishable key and the secret key into `.env.local`.

The first super admin (once): **Authentication → Users → Invite user** → your email. Then in the **SQL Editor**:

```sql
insert into public.staff (user_id, full_name, role)
select id, 'YOUR FULL NAME', 'super_admin' from auth.users where email = 'YOU@EXAMPLE.COM';
```

Every later user is added from `/admin/users`.

The madrasa's departments and classes are seeded by the migration of 2026-12-13 (Step 15); the session label is set in Step 15 and, after Phase 5, managed in `/admin/settings`.

## Step 11 — Cloudflare Turnstile

Cloudflare → Turnstile → Add widget, twice:

| Widget | Mode | Hostnames | Keys go to |
|---|---|---|---|
| `Admission forms` | Managed | the production domain and the preview domain | `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` (Vercel) |
| `Staff sign-in` | Managed | the same | Sitekey → `NEXT_PUBLIC_TURNSTILE_ADMIN_SITE_KEY`; secret → Supabase → Authentication → Attack Protection → "Enable Captcha protection", provider Cloudflare Turnstile |

Local work uses Cloudflare's testing pair (in `.env.example`), because `localhost` is not in a widget's hostname list.

## Step 12 — Email (hosting SMTP)

In the hosting control panel (cPanel → Email Accounts) create `admission@YOUR-DOMAIN` and note: SMTP host, port (465 with SSL, or 587), username, password, and **the hourly sending limit** (ask the host; `10-OPEN-ITEMS.md`, I-6). Put them in the `SMTP_*` variables.

In Cloudflare DNS for the sending domain, before any real email goes out: the host's **SPF** record, its **DKIM** record (cPanel → Email Deliverability shows both), and a **DMARC** record (`v=DMARC1; p=none; rua=mailto:YOU@YOUR-DOMAIN` to start). Without these, Gmail puts the emails in spam.

## Step 13 — Vercel

```bash
npx vercel login
npx vercel link
```

In the Vercel dashboard add every variable of `.env.example` for Production and Preview, except the secrets (`SUPABASE_SECRET_KEY`, `TURNSTILE_SECRET_KEY`, `SMTP_PASSWORD`): set those in Production only, and use the Turnstile testing pair and no SMTP in Preview. Keep `CONTENT_MODE=preview` in both until launch day. Do not run `vercel env pull` (it overwrites `.env.local`).

Domain: add it in Vercel → Domains, then in Cloudflare DNS create the record Vercel shows, with the proxy **off** (grey cloud, "DNS only").

After Phase 3 is deployed: Vercel → Firewall → a rule "POST limit per IP" (every POST, 20 per 60 seconds per IP), first in log mode, then 429 after a day of clean logs.

## Step 14 — Start Claude Code

```bash
claude
```

Check `/mcp` shows Playwright, then give the Phase 0 prompt from `docs/07-BUILD-PLAN.md` → "Prompts for Claude Code".

## Step 15 — Phase 3: the admission form goes live (owner, 2026-12-13)

Phase 3 adds the migration `supabase/migrations/20261213120000_departments_and_optional_class.sql`: the class may be empty for a department without classes, and the madrasa's six departments and the ten classes of কিতাব বিভাগ are seeded. Claude does not run anything against the project; these are your steps, in this order.

### Environment variables for the form

| Variable | Local (`.env.local`) | Preview | Production | Check |
|---|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | empty (the form shows as closed) | as today | the project URL | ✓ Production |
| `SUPABASE_SECRET_KEY` | empty | **not set** (Production only) | the secret key | ✓ Production only |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | testing sitekey `1x00000000000000000000AA` | testing sitekey | the "Admission forms" widget's sitekey | ✓ both |
| `TURNSTILE_SECRET_KEY` | testing secret `1x0000000000000000000000000000000AA` | testing secret | the widget's secret | ✓ both |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | not set (the Vercel address is used) | `https://mfqi.org` | ✓ Production |
| `SUPABASE_PHOTO_BUCKET` | `applicant-photos` | as today | `applicant-photos` (also the default) | |

Without `SUPABASE_SECRET_KEY` the form shows as closed. That is why Preview shows the form closed: the testing Turnstile pair always passes, so a preview address joined to the real database would take applications with no bot check. The one real check happens on Production after the merge (below). The Turnstile widget's hostname list must contain `mfqi.org`. The email settings (`SMTP_*`) are not needed until Phase 4 (step 16).

### Until Phase 5: a redeploy after every registration change

`/apply` is a static page: it reads the registration state, the session label and the departments when the site is built. Until the admin's registration switch exists (Phase 5), a change made in the SQL Editor shows on the page only after a redeploy. Once Phase 5 is live, change these in `/admin/settings` instead: the page follows at once, without a redeploy (step 17). A change made in the SQL Editor still needs a redeploy. The submit itself always asks the database, so a closed registration never accepts an application, whatever the page shows.

**Redeploy:** Vercel → the project → **Deployments** → the top deployment marked **Production** → the **⋯** menu → **Redeploy** → untick **Use existing Build Cache** → **Redeploy**. Wait until it shows **Ready**, then reload `https://mfqi.org/apply`.

**SQL Editor:** Supabase → the project → **SQL Editor** → **New query** → paste → **Run**.

### 1. Review the migration and run it (before the merge)

On the branch of pull request "Phase 3", in the project folder:

```bash
git fetch origin
git switch phase-3/admission-form
git pull
npx supabase db push --dry-run   # must list only 20261213120000_departments_and_optional_class.sql
npx supabase db push
```

Check in the SQL Editor:

```sql
select d.name as department, c.name as class
from public.departments d left join public.class_levels c on c.department_id = d.id
order by d.sort_order, c.sort_order;
```

Six departments; ten classes under কিতাব বিভাগ, none under the others. Running the migration a second time changes nothing.

Later, to replace the hand-edited types with generated ones:

```bash
npx supabase gen types typescript --linked > src/lib/supabase/database.types.ts
```

### 2. Merge the pull request

GitHub → the pull request → **Merge pull request**. Vercel builds Production by itself.

### 3. Set the session and open registration, then redeploy

```sql
update public.settings set session_label = '২০২৭', registration_open = true where id;
```

Then **redeploy** (above). `https://mfqi.org/apply` now shows the form, titled "ভর্তি পরীক্ষার নিবন্ধন ২০২৭".

### 4. Submit one test application

At `https://mfqi.org/apply`, fill the whole form (a photo too) and submit. Note the registration number on the success page (for example `MFQ-26-0001`; the two digits are the Dhaka year of the submission).

### 5. Remove the test application

In the SQL Editor, first see the row and its photo:

```sql
select id, reg_no, photo_path from public.applications where reg_no = 'MFQ-26-0001';
```

Then delete the row (the deletion is written to the audit log, which keeps it: that is intended):

```sql
delete from public.applications where reg_no = 'MFQ-26-0001';
```

The photo: Supabase → **Storage** → `applicant-photos` → the folder named in `photo_path` (for example `26`) → the file → **⋯** → **Delete**.

The counter, so that the first real application is `0001` again (only when no other application of that year exists):

```sql
select count(*) from public.applications where reg_no like 'MFQ-26-%';   -- must be 0
update public.reg_counters set last_no = 0 where yy = 26;
```

### 6. Close registration and redeploy, unless the owner launches

```sql
update public.settings set registration_open = false where id;
```

Then **redeploy** (above). `https://mfqi.org/apply` shows the closed notice again.

## Search (owner's steps, 2026-12-13)

Search Console is already verified for `https://mfqi.org` and the sitemap is submitted. The site itself now gives search engines the madrasa's name with "MFQI" in each title and description, and one block of structured data on `/`, `/en` and `/ar` (name in three languages, "MFQI", logo, address, map, phones, email, Facebook and YouTube). These steps are outside the code; Claude does none of them.

### 1. Send the old site to the new one

The old site `https://mfqi.netlify.app` still answers with its own copy, so search engines see two sites. Redirect every address of it permanently to the new site:

1. In the old site's files (the repository Netlify publishes), add a file named `_redirects` at the top of the published folder with this one line:
   ```
   /*  https://mfqi.org/:splat  301!
   ```
   (The `!` makes Netlify redirect even where a file exists at that address.)
2. Publish it on Netlify (push to its repository, or drag the folder into Netlify → Deploys).
3. Check: open `https://mfqi.netlify.app/` and `https://mfqi.netlify.app/anything` in a private window; both must land on `https://mfqi.org/…`.
4. Keep the Netlify site (do not delete it): the redirect works only while it exists.
5. If the old site was ever added to Search Console, use Settings → Change of address there, from the old property to `https://mfqi.org`.

### 2. Point the madrasa's listings to https://mfqi.org

Where the website field shows the old address or none, set it to `https://mfqi.org`:

- **Google Maps (Google Business Profile):** sign in with the account that manages the listing → search the madrasa's name on Google → "Edit profile" → Contact → Website → `https://mfqi.org` → Save. Google may take a few days to show it.
- **Facebook pages** (the madrasa's page `facebook.com/markazufaizilquran` and Al Fayez Media `facebook.com/AlFayezMedia`): open the page as its admin → Edit details (or Settings → Page info) → Website → `https://mfqi.org` → Save.
- **YouTube channel** (`youtube.com/@AlFayezMedia`): YouTube Studio → Customisation → Basic info → Links → add `https://mfqi.org` with the title "Website" → Publish.

### 3. After the next deploy

In Search Console: URL Inspection → `https://mfqi.org/` → "Request indexing" (and the same for `/en` and `/ar`), so the new titles are read sooner. Google's Rich Results Test (`search.google.com/test/rich-results`) with `https://mfqi.org/` should show "Organization" with no errors.

## Step 16 — Phase 4: emails and PDFs (overnight queue, 2026-12-13)

No database change in this phase: `email_log` and its insert right for the server already exist in the first migration. What the owner does, in this order, after Phase 3 is live:

### 1. The mailbox (as step 12)

In the hosting control panel create the sending mailbox (for example `admission@mfqi.org`) and note the SMTP host, port (465 with SSL, or 587 with STARTTLS), username, password, and the **hourly sending limit** (ask the host; `10-OPEN-ITEMS.md`, I-6). For 587 set `SMTP_SECURE=false`.

Add SPF and DKIM for that domain as the hosting tells you (DNS at Cloudflare, "DNS only"); without them the emails land in spam.

### 2. Vercel → Settings → Environment Variables, Production only

| Name | Value |
|---|---|
| `SMTP_HOST` | the host from 1 |
| `SMTP_PORT` | `465` (or `587`) |
| `SMTP_SECURE` | `true` for 465, `false` for 587 |
| `SMTP_USER` | the mailbox's full address |
| `SMTP_PASSWORD` | its password (secret: Production only, never in a file or a chat) |
| `MAIL_FROM` | `মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা <admission@mfqi.org>` (the mailbox from 1) |
| `MAIL_REPLY_TO` | the office address that reads replies, e.g. `mfqi.dhaka@gmail.com`, or empty |
| `MAIL_MAX_PER_MINUTE` | the hourly limit ÷ 60, rounded down, at most `20` |

Never set `MAIL_CAPTURE_DIR` on Vercel (it is refused there anyway). Preview keeps no SMTP: its emails are logged as `skipped`.

### 3. Redeploy, then send one test

Open registration (step 15.3), submit one application with an email address you can read, and check:

1. the email arrives (inbox, not spam) with the PDF attached, and the PDF shows Bengali and Arabic correctly;
2. the button in the email opens the same PDF;
3. in Supabase → Table Editor → `email_log`, the newest row has `status = sent`.

If the row says `failed`, its `error` column says why (`EAUTH 535` is a wrong username or password; `ETIMEDOUT` a wrong host or port). The application is saved either way. Remove the test application as in step 15.5 (its `email_log` rows stay, with `application_id` emptied).

## Step 17 — Phase 5: staff sign-in and the admin (overnight queue, 2026-12-14)

What the owner does, in this order, once the pull request "Phase 5" is reviewed. Nothing here was run against the real project: the sign-in was tested only against the local stand-in (`docs/review/REPORT.md`, item 3).

### 1. Run the migration (before the merge)

On the branch `phase-5/staff-admin`, in the project folder (the Phase 3 and earlier migrations first, as in step 15.1):

```bash
git fetch origin
git switch phase-5/staff-admin
git pull
npx supabase db push --dry-run   # must list 20261214090000_staff_admin.sql (and any earlier one not yet run)
npx supabase db push
npx supabase gen types typescript --linked > src/lib/supabase/database.types.ts
```

The migration makes the staff rules require the authenticator (`aal2`) while "MFA required" is on, and adds `my_access()`, `update_my_name()` and `application_counts()`. If `gen types` changes the file, commit it on the branch.

### 2. Supabase → Authentication

- **Sign In / Providers:** as step 10 (sign-up off, email confirmations on, password at least 12 characters with lower case, upper case, digits and symbols).
- **Multi-Factor:** TOTP **enabled** (Verification on, Enrollment on).
- **Attack Protection → Enable Captcha protection:** on, provider **Cloudflare Turnstile**, secret key = the `Staff sign-in` widget's secret (step 11). Leave **"Secure password change"** (re-authentication before a password change) off: the admin asks for the current session and the authenticator instead.
- **URL Configuration:** Site URL `https://mfqi.org`; Redirect URLs `https://mfqi.org/admin/**`.
- **Emails → SMTP Settings:** the madrasa's SMTP (step 10).
- **Emails → Templates → Invite user.** Subject: `মারকাযু ফয়জিল কুরআন: অ্যাডমিনে যোগ দেওয়ার আমন্ত্রণ`. Body (HTML):

  ```html
  <p>আসসালামু আলাইকুম।</p>
  <p>মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা-র ভর্তি অ্যাডমিনে আপনাকে যুক্ত করা হয়েছে। নিচের লিংকে গিয়ে একটি পাসওয়ার্ড ঠিক করুন, তারপর ফোনে অথেনটিকেটর চালু করুন।</p>
  <p><a href="{{ .SiteURL }}/admin/auth/confirm?token_hash={{ .TokenHash }}&type=invite">পাসওয়ার্ড ঠিক করুন</a></p>
  <p>লিংকটি একবারই ব্যবহার করা যাবে। মেয়াদ শেষ হলে সুপার অ্যাডমিনকে আবার আমন্ত্রণ পাঠাতে বলুন।</p>
  ```

- **Emails → Templates → Reset password.** Subject: `মারকাযু ফয়জিল কুরআন: পাসওয়ার্ড বদলানোর লিংক`. Body (HTML):

  ```html
  <p>আসসালামু আলাইকুম।</p>
  <p>আপনার অ্যাডমিন অ্যাকাউন্টের পাসওয়ার্ড বদলানোর অনুরোধ পাওয়া গেছে। নিচের লিংকে গিয়ে নতুন পাসওয়ার্ড দিন।</p>
  <p><a href="{{ .SiteURL }}/admin/auth/confirm?token_hash={{ .TokenHash }}&type=recovery">নতুন পাসওয়ার্ড দিন</a></p>
  <p>লিংকটি একবারই ব্যবহার করা যাবে। আপনি অনুরোধ না করে থাকলে এই ইমেইলটি উপেক্ষা করুন।</p>
  ```

  Both links must stay exactly in this form: the default `{{ .ConfirmationURL }}` link does not reach the admin's confirm page. (The wording is in `docs/review/STRINGS.md` for approval.)
- **Sessions** (only on a paid plan): "Time-box user sessions" 8 hours and "Inactivity timeout" 1 hour. On the free plan the app keeps both limits itself.

### 3. Vercel → Settings → Environment Variables

| Name | Production | Preview |
|---|---|---|
| `NEXT_PUBLIC_TURNSTILE_ADMIN_SITE_KEY` | the `Staff sign-in` widget's sitekey | Cloudflare's testing sitekey `1x00000000000000000000AA` |

`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are already set (step 15). The admin's server code also needs `SUPABASE_SECRET_KEY` (already set for Production in step 15; not on Preview, so on Preview the users screen shows no email addresses and inviting is refused).

### 4. The first super admin (once, after the merge and the deploy)

1. **SQL Editor**, if step 10's super admin row does not exist yet: invite yourself first (**Authentication → Users → Invite user** → your email), then

   ```sql
   insert into public.staff (user_id, full_name, role)
   select id, 'YOUR FULL NAME', 'super_admin' from auth.users where email = 'YOU@EXAMPLE.COM';
   ```

2. Open the invitation email, follow the link, choose a password, scan the QR code with an authenticator app (Google Authenticator, Microsoft Authenticator) and enter its code. You land on the dashboard.
3. If you were already a super admin from step 10 with a password: sign in at `https://mfqi.org/admin/login`; the admin asks you to set up the authenticator once.

### 5. Check, on Production

1. `/admin/settings` → the registration switch → close it → open `https://mfqi.org/apply` in a private window: the closed notice shows at once. Open it again the same way.
2. `/admin/users` → invite a second person as **পরীক্ষক** (examiner) → they follow the link, set a password and the authenticator, and see only ড্যাশবোর্ড, আবেদনসমূহ and পরীক্ষা ও ফলাফল.
3. Disable that person on `/admin/users`: their next click sends them to the sign-in page.
4. **Table Editor → `audit_log`:** the sign-ins, the registration change and the user changes are there with who did them.

## Step 18 — Phase 6: applications, exam scheduling, the email log (overnight queue, 2026-12-14)

What the owner does once the pull request "Phase 6" is reviewed, after step 17. Nothing here was run against the real project: it was tested against the local stand-in with 200 made-up applications (`docs/review/REPORT.md`, item 4). The sample applications exist only in that local stand-in; nothing seeds the real database.

### 1. Run the migration (before the merge)

```bash
git fetch origin
git switch phase-6/applications
git pull
npx supabase db push --dry-run   # must list 20261215090000_applications_admin.sql (and step 17's, if not yet run)
npx supabase db push
npx supabase gen types typescript --linked > src/lib/supabase/database.types.ts
```

It adds the five functions of docs/05 → "Functions" marked Phase 6 and changes no table. If `gen types` changes the file, commit it on the branch.

### 2. Nothing new in Vercel

The photos on the admin need `SUPABASE_SECRET_KEY` (set for Production in step 15). On Preview, without it, the list and the profile show initials in place of photos.

### 3. Check, on Production, with one test application of your own

1. `/admin/applications`: the tabs count, the search finds your registration number, the filter by department works.
2. Tick the row → "পরীক্ষার তারিখ দিয়ে ইমেইল পাঠান" → a date, time and place → the progress bar, then the summary. The email arrives with the application form attached.
3. Open the application: the history shows the date and the email; write an office note and save it.
4. "আবেদন বাতিল করুন" with a reason → the cancellation email arrives; then "পুনর্বহাল করুন".
5. `/admin/emails`: both emails are listed.
6. As super admin, "CSV এক্সপোর্ট" → open the file in Excel or Google Sheets: Bengali shows correctly.
7. Delete the test application (type its registration number). **Table Editor → `audit_log`:** `application_deleted` with its registration number, and the views, the export and the emails, each with who did it.

## Step 19 — Phase 7: exam day, results, enrolment, /status, the dashboard, the audit log (overnight queue, 2026-12-14)

What the owner does once the pull request "Phase 7" is reviewed, after step 18. Nothing here was run against the real project: it was tested against the local stand-in with 200 made-up applications (`docs/review/REPORT.md`, item 5).

### 1. Run the migration (before the merge)

```bash
git fetch origin
git switch phase-7/results
git pull
npx supabase db push --dry-run   # must list 20261216090000_results_dashboard.sql (and the earlier steps', if not yet run)
npx supabase db push
npx supabase gen types typescript --linked > src/lib/supabase/database.types.ts
```

It adds the three functions of docs/05 → "Functions" marked Phase 7 and changes no table, policy or grant on a table. If `gen types` changes the file, commit it on the branch.

### 2. Turnstile: allow the action "status"

Nothing to change if the Turnstile widget is not limited to certain actions. `/status` sends the action `status` (the form sends `apply`, the staff sign-in `admin`); the server checks it.

### 3. Firewall rule for /status (Vercel)

docs/06 asks for 15 status checks per IP per 10 minutes at the edge as well as in the app. **Vercel → Project → Firewall → Add rule:** name "status limit", if *Request path* equals `/status` and *Method* equals `POST`, then *Rate limit*: 15 requests per 600 seconds per IP, action *Deny*. (The app's own limit stays as the second layer.)

### 4. Check, on Production, with one test application of your own

1. Give it today's exam date (step 18, check 2).
2. **As the examiner:** `/admin/exams` → today's date → enter marks, "উত্তীর্ণ", the class and the last date → "সংরক্ষণ" shows "সংরক্ষিত".
3. **Open `/status`** with the registration number and the mobile: "পরীক্ষা সম্পন্ন, ফলাফল প্রক্রিয়াধীন", and no marks yet. Try a wrong mobile: one message, which does not say which part was wrong.
4. **As an admin:** `/admin/exams` → "এই তারিখের সব ফলাফল প্রকাশ করুন" → the summary; the result email arrives with the result sheet attached.
5. `/status` again: the marks, the class, the last date and "ফলাফল পত্র ডাউনলোড করুন".
6. The application's profile → "ভর্তি নিশ্চিত করুন" → দাখেলা নং → the "admission confirmed" email; `/status` shows "ভর্তি সম্পন্ন" and the দাখেলা নং.
7. **As super admin:** `/admin` shows the tiles, the five charts (each with "টেবিল আকারে দেখুন") and the recent activity; `/admin/audit` lists every step above with who did it.
8. Delete the test application (step 18, check 7).

## Step 20 — The multi-page site: sample sections and Production (2026-12-15)

The new pages carry some sections with sample wording, marked "নমুনা" (`docs/plans/site-pages.md` §5). They show on this computer and on Vercel Preview, and are left out of the Production build (`VERCEL_ENV=production`) until the madrasa's real content is in and the section is marked ready.

**How Production must be deployed.** Production is built by Vercel from `main`, as now. Vercel's documentation (read 2026-12-15) says:

- **Promote to Production, of a Preview deployment:** a complete rebuild with Production's environment variables (vercel.com/docs/deployments/promoting-a-deployment). The samples are left out.
- **Instant Rollback, or promoting an earlier Production deployment:** that build is reused as it is (vercel.com/docs/instant-rollback). It was made for Production, so it has no samples either.

The documentation does not state outright that `VERCEL_ENV` is `production` during a promotion's rebuild. So **after any promotion or rollback**, check once:

1. Open `https://mfqi.org/about` on Production.
2. Scroll to the end: there must be no section with the "নমুনা" mark ("ইতিহাস ও পথচলা", "শিক্ষকমণ্ডলী", "ক্যাম্পাস ও সুযোগ-সুবিধা").
3. If one is there, roll back (Vercel → Deployments → the previous Production deployment → Instant Rollback) and tell the developer.

**Nothing to set in Vercel.** `VERCEL_ENV` is set by Vercel itself on every build; no new variable, no dashboard change. `CONTENT_MODE` stays `preview` as before.

**When the madrasa sends a section's real content** (`docs/10-OPEN-ITEMS.md`, I-22 to I-31): the developer replaces every `[slot]` in `content/site/{bn,en,ar}.json` → `sections.<name>`, sets that section to `"ready"` in `content/site/data.json`, and runs `npm run test` (a ready section with a `[slot]` left fails it). After the merge, Production shows that section without the mark.

**After this pull request is merged, check on Production once:**

1. The eight menu links on `https://mfqi.org` open `/`, `/about`, `/departments`, `/achievements`, `/media`, `/gallery`, `/admission`, `/contact`, each with its own name marked in the menu.
2. The language button on `/media` opens `/en/media` and `/ar/media`.
3. `https://mfqi.org/sitemap.xml` lists the 24 pages.
4. No page shows a "নমুনা" mark (steps 1–3 above, on `/about`, `/departments`, `/media`, `/gallery`, `/admission` and `/contact`).
5. An old link such as `https://mfqi.org/#founder` lands on the home page's about glimpse.
