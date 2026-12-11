# CLAUDE.md — mfqi-admission

Website and online admission system for **মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা** (Markazu Faizil Quran Al Islami Dhaka), a madrasa in Mirpur-1, Dhaka.
Three parts: the madrasa's public website as the home page (Bengali, English, Arabic; `docs/11-HOMEPAGE.md`), the Bengali pages where a family applies and follows its application, and a staff admin that runs the whole admission from application to enrolment.
Three standards, always: fast, safe with children's data, and clear enough for a guardian on a low-cost phone.

---

## 0. PRIORITY 1 — FAST ON A PHONE

Most applicants use an Android phone on mobile data. Full rules: `docs/00-PERFORMANCE.md`. Read it before any work.

- **Every public page is static.** `src/app/(site)/layout.tsx` exports `ensureStatic = "navigation"`, so the build fails if a public page reads request data or uncached data. Never remove or weaken that line.
- **Public pages read the database only through one cached function** (`getPublicConfig`, `"use cache"` + `cacheTag("public-config")`): is registration open, and which departments and classes to offer. An admin change calls `updateTag("public-config")`. Nothing else on a public page touches the database on a visit.
- **Only these run on the server per request:** the three public Server Actions (submit application, check status, PDF download route) and everything under `/admin`.
- **Applicant data is never cached** in any shared cache. Admin pages and PDF responses are `private, no-store`.
- **`src/proxy.ts` matches `/admin/:path*` only.** Public requests never pass through it.
- **Fonts** through `next/font` only (four families, loaded by route: `DESIGN.md` §4, `docs/00-PERFORMANCE.md` §3). **Images** through `next/image`; on the home page only the hero logo is `priority`, every other picture is lazy and sized. **JavaScript:** Server Components by default; `"use client"` only for the form, the status checker, the theme switch, the home page parts listed in `docs/11-HOMEPAGE.md` §8, and admin tables, dialogs and charts. Charts and Turnstile load late and never on the home page.
- **Budget on every public page (Lighthouse mobile):** Performance ≥ 95, LCP ≤ 2.0 s, CLS ≤ 0.05, TBT ≤ 150 ms. A page over budget is not done. Fix the cause; never raise the budget.

---

## 1. Source of truth (highest first)

1. `content/` — every word a visitor reads, the form's fields, the pledges, the email and WhatsApp wording. The home page's words come from the madrasa's old site, kept unchanged in `docs/handoff/old-site/`.
2. `docs/01-PROJECT.md` — scope, roles, the admission workflow, confirmed facts, owner decisions. `docs/11-HOMEPAGE.md` — the owner's decisions of 2026-12-11 and the home page, section by section. `docs/10-OPEN-ITEMS.md` — what is still unknown.
3. `docs/00-PERFORMANCE.md` (priority 1), `docs/02-SITE-STRUCTURE.md` (routes, screens, the form, the dashboard), `docs/03-CONTENT.md` (language and content rules).
4. `DESIGN.md` — tokens and visual rules, light and dark.
5. `docs/04-ARCHITECTURE.md`, `docs/05-DATABASE.md`, `docs/06-SECURITY.md` — how it is built and protected.
6. `docs/handoff/` — the owner's original material: the paper admission form (`admission-form.png`), his brief (`owner-brief-bn.txt`), the frontend pipeline pack, the old website (`old-site/`) and the approved design sample (`design-sample/`). Reference. Where it disagrees with 1–5, 1–5 win, except that the old site's wording always wins for the home page.
7. Skill output (Impeccable, taste, web-design-guidelines, ui-ux-pro-max) — advisory only. If a skill suggestion contradicts 1–5, keep 1–5.

If `AGENTS.md` exists in the root (create-next-app writes it), follow it for Next.js version specifics: this Next.js has breaking changes, so read the guide in `node_modules/next/dist/docs/` before using an API.
Build order and "done" conditions: `docs/07-BUILD-PLAN.md`.

---

## 2. Before any work

- Read `docs/00-PERFORMANCE.md` first, every time. Then the docs for the area you touch: UI → `DESIGN.md` + `docs/02-SITE-STRUCTURE.md`; forms, data or admin → `docs/05-DATABASE.md` + `docs/06-SECURITY.md`.
- If a fact is missing, it stays a `{{TODO: ...}}` marker. If a decision is missing, stop and ask. Do not guess.
- Check `src/components` before creating a new component.
- Build mobile-first at 375, then 1440. Check both light and dark mode.
- The paper form is the list of what to ask, not how the page must look. The old site is the list of what the home page says, not how it must look. Build the home page to the approved sample, the admission pages to the standard of a well-made government or university admission portal, and the admin to the standard of a modern SaaS dashboard.

---

## 3. Workflow per page or feature

1. **Plan** — list the sections or screens, every state, the files you will touch, and which parts need `"use client"` and why. Wait for approval on new pages.
2. **Build** — tokens only from CSS variables; no hard-coded hex, font sizes or shadows outside `DESIGN.md`.
3. **Review** — `/impeccable critique`, then the `web-design-guidelines` skill on the changed files.
4. **Browser QA (Playwright MCP)** — open `http://localhost:3000/<route>` at 375 and 1440, in light and dark mode. Screenshot, check everything the content file calls for is present, click every button and link, tab through for focus order, check nothing overflows or overlaps and that Bengali text is not clipped. Fix before continuing.
5. **Checks** — `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` (the build must list every public route as static). Then Lighthouse in mobile mode on changed public pages: it must meet the budget in §0. Put the scores in the pull request.
6. **Finish** — `/impeccable polish`; for forms also `/impeccable harden`. Work on a branch and open a pull request. Do not push to `main`.

**Done** = all states built (default, hover, focus-visible, active, disabled, loading, error, empty), light and dark, checks green, performance budget met, screenshots at 375 and 1440 reviewed.

---

## 4. Language and content rules

- **The home page is in three languages** (`/` Bengali, `/en` English, `/ar` Arabic, right to left). **Everything else is Bengali:** the admission form, status page, pledges, terms, privacy, admin, emails, PDFs, WhatsApp messages, error messages. Code, comments, commit messages and these documents stay English.
- **The home page says what the old site says, in all three languages, and nothing else.** Every section and item of the old site appears (`docs/11-HOMEPAGE.md` §3 is the checklist). Copy the words character for character from `docs/handoff/old-site/`; never reword, re-translate, shorten or add. The only new words are those listed in `docs/11-HOMEPAGE.md` §6.
- All visible text comes from `content/`. Never hard-code copy in components.
- **Numbers and dates shown to people are Bengali** (`১২ ডিসেম্বর, ২০২৬`, `০১৭…`), formatted with `Intl` (`bn-BD`, time zone `Asia/Dhaka`). On `/en` and `/ar` the digits are the ones the old site's text already uses. Registration numbers (`MFQ-26-0001`), email addresses and stored values stay Latin. Inputs accept Bengali digits and store Latin digits.
- **Never reword the pledges** (`content/pledges.json`): they are the madrasa's own text from the paper form.
- Never invent facts about the madrasa: departments, classes, fees, dates, phone numbers, results, names, an ayah or hadith. Arabic comes only from the old site's Arabic text, `content/site.json` and the form's Arabic labels, shown exactly as written.
- Never set `"reviewed": true`. Only the madrasa approves a text, in writing.
- Islamic etiquette: respectful wording, no music or sound, no arches, domes or minarets as decoration. The only photographs are the madrasa's own from the old site (`public/images/home/`), shown as content where the old site shows them, never as decoration or background, and never on the admission pages or in the admin.

## 5. Security rules

- The applicants are mostly children. Collect only the fields in `content/form.json`. Never add a field for NID, passport, bank or payment details. The only upload is the passport-size photo.
- Every public action: Zod validation on the server, Turnstile token verified on the server, honeypot field `website`, minimum 3 seconds fill time, length limits, per-IP limit.
- `SUPABASE_SECRET_KEY`, `SMTP_PASSWORD` and `TURNSTILE_SECRET_KEY` are used only in files that import `"server-only"`. Never log them, and never log an applicant's details.
- Every table has RLS. Never add a policy or a grant for `anon`. A new application is created only through `public.submit_application()`. Never grant the API roles more than `docs/05-DATABASE.md` lists.
- `/admin` requires a signed-in, active staff member (and `aal2` while `settings.mfa_required` is on); check it in the page or action as well as in `proxy.ts`. Check the role for every action (`docs/01-PROJECT.md` → "Roles").
- **The audit log is add-only and is never hidden from the super admin.** Every change, view of a list, export, email, WhatsApp click and deletion is recorded with who did it. Only the super admin deletes an application.
- Photos live in a private Storage bucket and are shown to staff through short-lived signed URLs only. PDFs are opened by a 64-character access token or a staff session, never by registration number alone.
- Database changes go in a new file under `supabase/migrations/`. Never edit an applied migration. Never run a command against the remote database or change a dashboard setting: write the steps for the owner.
- Do not add analytics, trackers, or third-party scripts without being asked.

## 6. Design rules

- Follow `DESIGN.md` (version 2) exactly: the logo's colors — teal `#0E6A86`, the dark band `#0A3F52`, lime `#B7D748` as the one bright accent, green `#0B6B45` for the primary button, page background `#F3F8FA`; every token has a dark-mode value. Fonts: Anek Bangla (Bengali and English), and for Arabic Aref Ruqaa (the name), Amiri (headings) and Noto Naskh Arabic (text). The approved sample is in `docs/handoff/design-sample/`.
- Light and dark mode both ship, through `next-themes` with the `class` strategy; the switch is in the header and in the admin top bar. Never rely on color alone for a status: a status badge has an icon and a label.
- Charts follow `DESIGN.md` §10: fixed series colors, legend, tooltip, table view, never a dual axis.
- No sliders, countdown timers, or animated "0+" counters. No emoji as icons: the old site's emoji become line icons (`docs/11-HOMEPAGE.md` §4). One primary button per section. Buttons are at least 48px tall on phones.
- Do not change branding, wording or visual design unless asked.
- A component added later with `shadcn add` is restyled to the DESIGN.md tokens before it is used: shadcn's own color names (`bg-background`, `text-muted-foreground`, `border-input`, `ring-ring` and the rest) fail `npm run test`.

---

# Frontend Design Engineering Rules (Score 98/100 Pipeline)

1. DESIGN SYSTEM GROUNDING (DESIGN.md):
   - Always read `./DESIGN.md` before creating or modifying any UI component.
   - Strictly enforce the exact hex colors, typography scale, spacing tokens, border radius, and shadow tokens defined in `./DESIGN.md`.

2. ANTI-SLOP GOVERNANCE (Impeccable & Taste-Skill):
   - Never use generic purple-to-blue gradient text headlines.
   - Never place emoji icon tiles above feature headings; use clean SVG icons instead.
   - Run `/impeccable audit` and `/impeccable polish` across COMPONENTS, TYPOGRAPHY, and BACKGROUND layers.
   - Respect calibrated Taste parameters: BOLD (Design Variance), MOTION (Motion Intensity), and DENSITY (Visual Density).

3. UX & ACCESSIBILITY AUDIT (Vercel Web Design Guidelines):
   - Every interactive button or close icon must have a minimum hit target of 24x24px (44x44px on mobile touch targets).
   - Never disable browser zoom (`user-scalable=no` or `maximum-scale=1` is strictly forbidden).
   - Every async form submission or action button must display an explicit `<Spinner />` loading state while pending.

4. CLOSED-LOOP BROWSER QA (Microsoft Playwright MCP):
   - After building or updating any page, open the live localhost URL using Playwright MCP.
   - Click interactive buttons, take a real browser screenshot (`take_screenshot`), verify that no close (`X`) button or CTA overflows its card or overlaps text, and fix all visual bugs before completing the task.
