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
- **Authentication → Emails → SMTP Settings:** custom SMTP **on**, with the same hosting SMTP as step 12 (sender name `মারকাযু ফয়জিল কুরআন`), so invitation and password-reset emails come from the madrasa's address. The invitation and reset templates are written in Phase 5.
- **Project Settings → API keys:** copy the project URL, the publishable key and the secret key into `.env.local`.

The first super admin (once): **Authentication → Users → Invite user** → your email. Then in the **SQL Editor**:

```sql
insert into public.staff (user_id, full_name, role)
select id, 'YOUR FULL NAME', 'super_admin' from auth.users where email = 'YOU@EXAMPLE.COM';
```

Every later user is added from `/admin/users`.

The real session label and the real departments and classes are entered in `/admin/settings` after Phase 5 (`10-OPEN-ITEMS.md`). For local work, Phase 0 adds a seed script from `content/departments.sample.json`.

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
