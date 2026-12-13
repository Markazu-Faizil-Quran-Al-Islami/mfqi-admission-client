# 07 · Build plan

Ten phases, with Phase 1R and Phases 2A and 2B inserted on 2026-12-11 by the owner's decisions of `11-HOMEPAGE.md`. Each ends with a condition that can be checked, and each has the prompt to give Claude Code. `10-OPEN-ITEMS.md` goes to the madrasa on day one, because Phase 9 depends on its answers.

| Phase | Work | Done when |
|---|---|---|
| 0. Setup | `08-SETUP.md` steps; then the content loader with Zod schemas, `scripts/check-content.ts`, the `content:check` and `prebuild` scripts; `src/lib/bn.ts` with unit tests; `(site)/layout.tsx` with `ensureStatic = "navigation"`; `tests/db/` (the access and status checks of `05-DATABASE.md` in PGlite); Lighthouse CI with the budget of `00-PERFORMANCE.md` §4 | An empty site opens on a Vercel preview, CI is green, `npm run content:check` prints its lists, the database tests pass |
| 1. Design system | `DESIGN.md` tokens in `globals.css` for light and dark, the fonts through `next/font`, `next-themes`, shadcn components restyled to the tokens, Spinner, StatusBadge, form fields with every state, the star pattern and the arch (version 1, replaced by Phase 1R); a `/dev/components` page showing every component in every state in both modes | Every `DESIGN.md` value is a token; no loose hex in the code; both modes pass contrast |
| 1R. Redesign of the design system (2026-12-11) | Tokens, fonts and every existing component move to `DESIGN.md` version 2; `decor/frame.tsx` (the arch) and `decor/star-pattern.tsx` deleted; the rings-and-arc decoration and the section label added; `/dev/components` in light, dark and one right-to-left Arabic block; the document edits of `11-HOMEPAGE.md` §9; the design-token tests updated. No home page yet | Checks green; `/dev/components` screenshots at 375 and 1440 in light and dark match the sample's look; JavaScript on `/` not above its Phase 1 size |
| 2A. Layout and the first half of the home page | The content model and its tests (`11-HOMEPAGE.md` §7); the three language routes `/`, `/en`, `/ar`; top bar, header, menu sheet, footer; sections 2 to 8 of `11-HOMEPAGE.md` §3 (hero to founder) in three languages; add `/en` and `/ar` to `lighthouserc.json` | The counts of `11-HOMEPAGE.md` §3 for sections 0 to 8 and 18 on `/`, `/en`, `/ar`; the budget met on all three |
| 2B. The second half and the legal pages | Sections 9 to 17 (achievements to contact) in three languages; `/pledges`, `/terms`, `/privacy`; `sitemap.ts`, `robots.ts`; `getPublicConfig()` (needed from Phase 3); add `/pledges`, `/terms`, `/privacy` to `lighthouserc.json` | Every count of `11-HOMEPAGE.md` §3 on the three routes; the source test of §7 passes; the budget met; the owner has seen the three pages on the preview link |
| 2C. The owner's corrections (2026-12-12) | The corrections A to L of 2026-12-12 to the home page on `/`, `/en`, `/ar` (no top bar; the header's language button; centered section headers; the old site's layouts for board results, departments, gallery and admission; the video play button; placeholders; the footer); then the header's per-language breakpoints (`DESIGN.md` §5) and the web-design-guidelines review of the changed files. `/impeccable critique` and `polish` are deferred to the end of Phase 3 (owner, 2026-12-12) | The corrections visible at 375 and 1440 on `/` and `/ar` in both modes; the budget met; no added script |
| 3. Admission form | `/apply` opening with the five admission steps and the "what to keep ready" list (moved from the old home page, `11-HOMEPAGE.md` §6), then every section and behaviour of `02-SITE-STRUCTURE.md`, the Zod schema, the photo picker, Turnstile, `submitApplication`, `/apply/success`, the closed state; add `/apply` to `lighthouserc.json`; at the end, `/impeccable critique` and `/impeccable polish` over `/apply` **and the home page** (`/`, `/en`, `/ar`), deferred from Phase 2C (owner, 2026-12-12), and their fixes | A test application is stored with a registration number; closed registration refuses it; a duplicate is refused; axe shows zero serious issues; the critique and polish of the home page are done and their findings fixed or listed |
| 4. Email and PDF | Nodemailer transport, the email template and the seven emails, `email_log`; the application PDF and the result sheet PDF; the PDF routes; the registration email after submit | Submitting the form sends a real email with a correct Bengali PDF; a wrong SMTP password is logged as failed and the application is still saved |
| 5. Admin base | Sign-in, invitation, password, authenticator; `proxy.ts`, `requireStaff`; sidebar and top bar; `content/admin.json`; users screen; settings screen (registration switch, session, exam defaults, departments and classes); my account | No admin page opens without a session; each role sees only its menu; closing registration changes the public pages at once |
| 6. Applications | The list (tabs, search, filters, pagination, selection), one application's page with its history, bulk exam scheduling with email and progress, WhatsApp button, notes, cancel, restore, delete, CSV export, email log | 30 selected applicants get the exam email in one action with a correct summary; every action appears in the history |
| 7. Exam day, results, enrolment, dashboard | `/admin/exams`, mark absent, save result, publish results with the PDF, confirm enrolment; `/status` for the family; the dashboard's tiles and five charts with table views; audit log screen; add `/status` to `lighthouserc.json` | The whole workflow of `01-PROJECT.md` runs end to end on the preview; the dashboard numbers match the list's counts |
| 8. Security, speed, accessibility | Every row of `06-SECURITY.md` → "Pre-launch checks"; CSP; a full Lighthouse pass; axe and a keyboard pass on every screen; e2e tests of the workflow for each role | All checks pass; every public page meets the budget |
| 9. Information, approval, launch | Remaining `{{TODO}}` values, the real departments and classes, approval of the pledges page, emails and legal pages; then `09-LAUNCH-CHECKLIST.md` | `CONTENT_MODE=production npm run content:check` passes and the checklist is complete |

Speed is checked in every phase, not only in phase 8: a page that misses the budget is not done.

Rules for every phase: `CLAUDE.md` §0 and §3 (plan → build → review → browser QA → checks → finish), one branch and one pull request per piece of work.

Delete `/dev/components` (or block it in production mode) before launch.

---

## Prompts for Claude Code

Start each phase in a fresh session (`/clear`). Paste the prompt as it is. Every prompt begins with a plan step: read the plan, answer its questions, then tell it to continue.

### Phase 0 (after `08-SETUP.md`)

```text
Read CLAUDE.md, AGENTS.md, DESIGN.md and everything in docs/ numbered 00 to 07. docs/00-PERFORMANCE.md is priority 1.
Do Phase 0 of docs/07-BUILD-PLAN.md, the part after setup:
1. src/lib/content/: typed loader (static JSON imports) + Zod schemas for every file in content/ and content/pages.
2. scripts/check-content.ts as docs/03-CONTENT.md describes, plus the npm scripts "content:check" and "prebuild".
3. src/lib/bn.ts (toBn, toEn, formatDate, formatDateTime, formatExamDate, normalizeMobile, weekStart) with unit tests.
4. src/app/(site)/layout.tsx with ensureStatic = "navigation"; move the home page into (site).
5. tests/db/: run docs/database/init_admission.sql in PGlite with stand-ins for Supabase's roles and auth.uid(), and test every rule of docs/05-DATABASE.md (access per role, status rules, registration numbers, the add-only log).
6. Lighthouse CI in .github/workflows/ci.yml with the budget of docs/00-PERFORMANCE.md §4.
Step 1 is plan only: show me the files you will create, then wait for my approval. Do not build any page yet.
```

### Phase 1

Done (pull request #2). Its look (the star pattern, the arch, emerald and gold) was rejected on 2026-12-11 and replaced by Phase 1R; the prompt is kept as a record.

```text
Read CLAUDE.md, DESIGN.md and docs/00-PERFORMANCE.md.
Do Phase 1 of docs/07-BUILD-PLAN.md: the design system.
Put every DESIGN.md token in src/app/globals.css for light and dark, load the three fonts through next/font, add next-themes (class strategy), restyle the shadcn components to the tokens, and build Spinner, StatusBadge, the form field with all its states, the star pattern and the arch.
Build /dev/components showing every component in every state, in both modes.
Plan first and wait for my approval. After building: /impeccable critique, the web-design-guidelines skill, then Playwright screenshots of /dev/components at 375 and 1440 in light and dark.
```

### Phase 2

```text
Read CLAUDE.md, DESIGN.md, docs/00-PERFORMANCE.md and docs/02-SITE-STRUCTURE.md.
Do Phase 2 of docs/07-BUILD-PLAN.md: public header, mobile menu, footer, theme switch, Home, Pledges, Terms and Privacy from their content files, getPublicConfig() as docs/00-PERFORMANCE.md §1 describes, sitemap.ts and robots.ts.
Every page must stay static (ensureStatic) and meet the budget.
The header, theme switch and mobile menu must fit in the roughly 14 KiB of JavaScript left on "/" (150 KiB brotli budget, measured baseline 136.3 KiB; check with npm run perf:js). If an accessible mobile menu cannot fit, stop and report the measured size of each client component instead of dropping accessibility or changing the budget.
Add /pledges, /terms and /privacy to the "url" list of lighthouserc.json, so Lighthouse CI checks them against the budget.
Plan first (sections per page, which parts are client components and why) and wait for my approval. Finish with the full workflow of CLAUDE.md §3, including Lighthouse scores.
```

### Phase 3

```text
Read CLAUDE.md, DESIGN.md, docs/02-SITE-STRUCTURE.md (the "Admission form" part), docs/04-ARCHITECTURE.md ("A family applies"), docs/05-DATABASE.md, docs/06-SECURITY.md, content/form.json, content/pledges.json and content/locations.json.
Do Phase 3 of docs/07-BUILD-PLAN.md: /apply opening with the five admission steps and the "what to keep ready" list (moved from the old home page, docs/11-HOMEPAGE.md §6), the admission form, its Zod schema (browser + server), the photo picker, Turnstile, the submitApplication action, /apply/success and the closed state. No email yet (Phase 4).
Plan first: the schema, the component tree, each behaviour in docs/02 and how you will test it. Wait for my approval.
Add /apply to the "url" list of lighthouserc.json (its 190 KiB brotli JavaScript budget is already in scripts/js-budget.ts).
Finish with /impeccable harden, axe, and Playwright at 375 and 1440 in both modes: fill the whole form, submit, check the registration number.
Then /impeccable critique and /impeccable polish over /apply and the home page (/, /en, /ar), deferred from Phase 2C (owner, 2026-12-12): fix what they find, or list it in the pull request.
```

### Phase 4

```text
Read CLAUDE.md, docs/03-CONTENT.md ("Emails", "PDFs"), docs/04-ARCHITECTURE.md, docs/reference/pdf-bengali.ts.txt and content/messages.json.
Do Phase 4 of docs/07-BUILD-PLAN.md: the Nodemailer transport, one email template and the seven emails, email_log, the application PDF and the result sheet PDF with pdfkit and assets/fonts, the two PDF routes, and the registration email after submit (after()).
On /apply/success, show again the "আবেদনপত্র ডাউনলোড করুন" button and the sentence about the copy sent by email, both hidden in Phase 3 (owner, 2026-12-13).
Plan first and wait for my approval. Show me both PDFs as images and one email as HTML before you finish.
```

### Phase 5

```text
Read CLAUDE.md, DESIGN.md, docs/01-PROJECT.md ("Roles"), docs/02-SITE-STRUCTURE.md (admin parts), docs/04-ARCHITECTURE.md ("Staff sign-in"), docs/05-DATABASE.md and docs/06-SECURITY.md.
Do Phase 5 of docs/07-BUILD-PLAN.md: staff sign-in with the authenticator, invitation and set-password pages, proxy.ts for /admin only, requireStaff, the admin shell (sidebar, top bar), content/admin.json, and the users, settings and account screens.
The sidebar lists, under "আবেদনসমূহ", one link per active department with its count, opening the list filtered to it. The admin's layout follows the owner's reference of 2026-12-13 as written in docs/02-SITE-STRUCTURE.md (layout only; nothing copied from his plugin; DESIGN.md's look and Bengali text; no payments, coupons, billing, IP addresses, birthdays or referral sources).
The registration switch (and every settings change the public pages read: the closed message, phones, session label, departments and classes) must refresh the cached public config with updateTag("public-config"), so /apply follows it at once and no redeploy is needed from then on (until Phase 5, docs/08-SETUP.md Step 15 asks for a redeploy).
Plan first and wait for my approval. Write the owner's Supabase dashboard steps into docs/08-SETUP.md; do not change any remote setting yourself.
```

### Phase 6

```text
Read CLAUDE.md, DESIGN.md, docs/00-PERFORMANCE.md §2, docs/02-SITE-STRUCTURE.md ("Applications list", "One application", "Other admin screens"), docs/04-ARCHITECTURE.md ("Bulk exam scheduling", "WhatsApp") and docs/05-DATABASE.md.
Do Phase 6 of docs/07-BUILD-PLAN.md: the applications list, one application's page with history, bulk exam scheduling with email in batches of 10 and a progress bar, the WhatsApp button, notes, cancel, restore, delete, CSV export, and the email log.
One application is a student profile: a "তালিকায় ফিরুন" link; a profile card on top (photo or initials, name, registration number, chips for department, class, new/old, residency, the status badge); titled groups of label and value pairs in a grid, in the form's sections; a side panel that stays in view with the next action by status and the office note; the PDF and message buttons; the history timeline. Status changes are "next action" buttons under the database's status rules, never a free status select. The admin's layout follows the owner's reference of 2026-12-13 as written in docs/02-SITE-STRUCTURE.md (layout only; nothing copied from his plugin; DESIGN.md's look and Bengali text; no payments, coupons, billing, IP addresses, birthdays or referral sources).
Plan first and wait for my approval. Seed 200 realistic Bengali sample applications locally for testing (a script, never the remote database).
```

### Phase 7

```text
Read CLAUDE.md, DESIGN.md §10, docs/01-PROJECT.md ("The admission workflow"), docs/02-SITE-STRUCTURE.md ("Dashboard", "Exam day", "Status") and docs/05-DATABASE.md ("Status rules").
Do Phase 7 of docs/07-BUILD-PLAN.md: the exam-day screen, mark absent, save result, publish results with the result sheet PDF, confirm enrolment, the family's /status page, the dashboard (tiles + five charts with table views, loaded with next/dynamic), and the audit log screen.
The dashboard opens with a row of cards (the total and one per department: line icon, count, name, "তালিকা দেখুন"), a per-department breakdown as bars with percentages, and a status overview (each status with a colored dot, its count and percentage); then the planned tiles, charts and lists, and a "সাম্প্রতিক আবেদন" table. The admin's layout follows the owner's reference of 2026-12-13 as written in docs/02-SITE-STRUCTURE.md (layout only; nothing copied from his plugin; DESIGN.md's look and Bengali text; no payments, coupons, billing, IP addresses, birthdays or referral sources).
On the success page, show the "আবেদনের অবস্থা দেখুন" link once /status exists.
Add /status to the "url" list of lighthouserc.json, so Lighthouse CI checks it against the budget.
Plan first and wait for my approval. Then run the whole workflow end to end with Playwright for each role.
```

### Phase 8

```text
Read CLAUDE.md, docs/00-PERFORMANCE.md and docs/06-SECURITY.md.
Do Phase 8 of docs/07-BUILD-PLAN.md: go through "Pre-launch checks" of docs/06-SECURITY.md one by one and show me the proof for each; add the CSP; run Lighthouse on every public page, axe and a keyboard pass on every screen, and e2e tests of the workflow for each role.
List anything you could not prove and why. Do not weaken a check to make it pass.
```### Phase 1R

```text
Read CLAUDE.md, DESIGN.md (version 2), docs/11-HOMEPAGE.md and docs/00-PERFORMANCE.md. Open the approved sample in docs/handoff/design-sample/.
Do Phase 1R of docs/11-HOMEPAGE.md §10: move the tokens, fonts and every existing component to DESIGN.md version 2; delete the arch (decor/frame.tsx) and the star pattern; add the rings-and-arc decoration and the section label; update /dev/components (light, dark, and one right-to-left Arabic block); make the document edits of docs/11-HOMEPAGE.md §9; update the tests. Do not build the home page in this phase.
Plan first and wait for my approval. Finish with the full workflow of CLAUDE.md §3 and screenshots of /dev/components at 375 and 1440 in light and dark.
```

### Phase 2A

```text
Read CLAUDE.md, DESIGN.md, docs/11-HOMEPAGE.md, docs/00-PERFORMANCE.md and docs/03-CONTENT.md. Open the sample in docs/handoff/design-sample/.
Do Phase 2A of docs/11-HOMEPAGE.md §10: the home content model and its tests (§7), the routes /, /en and /ar, the top bar, header, menu sheet and footer, and sections 2 to 8 of §3 (hero to founder) in three languages, every word copied from docs/handoff/old-site/.
Every page must stay static (ensureStatic) and meet the budget on all three routes; check the JavaScript with npm run perf:js after each client component. If a page cannot fit, stop and report the measured size of each client component; the owner decides.
Add /en and /ar to lighthouserc.json.
Plan first (sections, which parts are client components and why) and wait for my approval. Finish with the full workflow of CLAUDE.md §3, including Lighthouse scores and the §3 counts.
```

### Phase 2B

```text
Read CLAUDE.md, DESIGN.md, docs/11-HOMEPAGE.md, docs/00-PERFORMANCE.md and docs/02-SITE-STRUCTURE.md.
Do Phase 2B of docs/11-HOMEPAGE.md §10: sections 9 to 17 of §3 (achievements to contact) in three languages; /pledges, /terms and /privacy from their content files; sitemap.ts and robots.ts; getPublicConfig() as docs/00-PERFORMANCE.md §1 describes.
Add /pledges, /terms and /privacy to lighthouserc.json. The source test of docs/11-HOMEPAGE.md §7 must pass.
Plan first and wait for my approval. Finish with the full workflow of CLAUDE.md §3, including Lighthouse scores and the §3 counts.
```

### Phase 3

```text
Read CLAUDE.md, DESIGN.md, docs/02-SITE-STRUCTURE.md (the "Admission form" part), docs/04-ARCHITECTURE.md ("A family applies"), docs/05-DATABASE.md, docs/06-SECURITY.md, content/form.json, content/pledges.json and content/locations.json.
Do Phase 3 of docs/07-BUILD-PLAN.md: the admission form, its Zod schema (browser + server), the photo picker, Turnstile, the submitApplication action, /apply/success and the closed state. No email yet (Phase 4).
Plan first: the schema, the component tree, each behaviour in docs/02 and how you will test it. Wait for my approval.
Add /apply to the "url" list of lighthouserc.json (its 190 KiB brotli JavaScript budget is already in scripts/js-budget.ts).
Finish with /impeccable harden, axe, and Playwright at 375 and 1440 in both modes: fill the whole form, submit, check the registration number.
Then /impeccable critique and /impeccable polish over /apply and the home page (/, /en, /ar), deferred from Phase 2C (owner, 2026-12-12): fix what they find, or list it in the pull request.
```

### Phase 4

```text
Read CLAUDE.md, docs/03-CONTENT.md ("Emails", "PDFs"), docs/04-ARCHITECTURE.md, docs/reference/pdf-bengali.ts.txt and content/messages.json.
Do Phase 4 of docs/07-BUILD-PLAN.md: the Nodemailer transport, one email template and the seven emails, email_log, the application PDF and the result sheet PDF with pdfkit and assets/fonts, the two PDF routes, and the registration email after submit (after()).
On /apply/success, show again the "আবেদনপত্র ডাউনলোড করুন" button and the sentence about the copy sent by email, both hidden in Phase 3 (owner, 2026-12-13).
Plan first and wait for my approval. Show me both PDFs as images and one email as HTML before you finish.
```

### Phase 5

```text
Read CLAUDE.md, DESIGN.md, docs/01-PROJECT.md ("Roles"), docs/02-SITE-STRUCTURE.md (admin parts), docs/04-ARCHITECTURE.md ("Staff sign-in"), docs/05-DATABASE.md and docs/06-SECURITY.md.
Do Phase 5 of docs/07-BUILD-PLAN.md: staff sign-in with the authenticator, invitation and set-password pages, proxy.ts for /admin only, requireStaff, the admin shell (sidebar, top bar), content/admin.json, and the users, settings and account screens.
The sidebar lists, under "আবেদনসমূহ", one link per active department with its count, opening the list filtered to it. The admin's layout follows the owner's reference of 2026-12-13 as written in docs/02-SITE-STRUCTURE.md (layout only; nothing copied from his plugin; DESIGN.md's look and Bengali text; no payments, coupons, billing, IP addresses, birthdays or referral sources).
The registration switch (and every settings change the public pages read: the closed message, phones, session label, departments and classes) must refresh the cached public config with updateTag("public-config"), so /apply follows it at once and no redeploy is needed from then on (until Phase 5, docs/08-SETUP.md Step 15 asks for a redeploy).
Plan first and wait for my approval. Write the owner's Supabase dashboard steps into docs/08-SETUP.md; do not change any remote setting yourself.
```

### Phase 6

```text
Read CLAUDE.md, DESIGN.md, docs/00-PERFORMANCE.md §2, docs/02-SITE-STRUCTURE.md ("Applications list", "One application", "Other admin screens"), docs/04-ARCHITECTURE.md ("Bulk exam scheduling", "WhatsApp") and docs/05-DATABASE.md.
Do Phase 6 of docs/07-BUILD-PLAN.md: the applications list, one application's page with history, bulk exam scheduling with email in batches of 10 and a progress bar, the WhatsApp button, notes, cancel, restore, delete, CSV export, and the email log.
One application is a student profile: a "তালিকায় ফিরুন" link; a profile card on top (photo or initials, name, registration number, chips for department, class, new/old, residency, the status badge); titled groups of label and value pairs in a grid, in the form's sections; a side panel that stays in view with the next action by status and the office note; the PDF and message buttons; the history timeline. Status changes are "next action" buttons under the database's status rules, never a free status select. The admin's layout follows the owner's reference of 2026-12-13 as written in docs/02-SITE-STRUCTURE.md (layout only; nothing copied from his plugin; DESIGN.md's look and Bengali text; no payments, coupons, billing, IP addresses, birthdays or referral sources).
Plan first and wait for my approval. Seed 200 realistic Bengali sample applications locally for testing (a script, never the remote database).
```

### Phase 7

```text
Read CLAUDE.md, DESIGN.md §10, docs/01-PROJECT.md ("The admission workflow"), docs/02-SITE-STRUCTURE.md ("Dashboard", "Exam day", "Status") and docs/05-DATABASE.md ("Status rules").
Do Phase 7 of docs/07-BUILD-PLAN.md: the exam-day screen, mark absent, save result, publish results with the result sheet PDF, confirm enrolment, the family's /status page, the dashboard (tiles + five charts with table views, loaded with next/dynamic), and the audit log screen.
The dashboard opens with a row of cards (the total and one per department: line icon, count, name, "তালিকা দেখুন"), a per-department breakdown as bars with percentages, and a status overview (each status with a colored dot, its count and percentage); then the planned tiles, charts and lists, and a "সাম্প্রতিক আবেদন" table. The admin's layout follows the owner's reference of 2026-12-13 as written in docs/02-SITE-STRUCTURE.md (layout only; nothing copied from his plugin; DESIGN.md's look and Bengali text; no payments, coupons, billing, IP addresses, birthdays or referral sources).
On the success page, show the "আবেদনের অবস্থা দেখুন" link once /status exists.
Add /status to the "url" list of lighthouserc.json, so Lighthouse CI checks it against the budget.
Plan first and wait for my approval. Then run the whole workflow end to end with Playwright for each role.
```

### Phase 8

```text
Read CLAUDE.md, docs/00-PERFORMANCE.md and docs/06-SECURITY.md.
Do Phase 8 of docs/07-BUILD-PLAN.md: go through "Pre-launch checks" of docs/06-SECURITY.md one by one and show me the proof for each; add the CSP; run Lighthouse on every public page, axe and a keyboard pass on every screen, and e2e tests of the workflow for each role.
List anything you could not prove and why. Do not weaken a check to make it pass.
```
