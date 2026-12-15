# Decisions taken without the owner (overnight queue, 2026-12-13)

Where a question would have gone to the owner, the choice that follows the documents most literally and is easiest to undo was taken and the work went on. Each entry: the question, the choice, the other options. Any of them can be reversed before merge.

## Item 1 · Search visibility

**D1-1. Which links go into `sameAs`?** The brief says "the Facebook and YouTube links in content/home/data.json". data.json names them by key in `footer.social`: the madrasa's Facebook page, Al Fayez Media's Facebook and YouTube, and the founder's Facebook page. *Choice:* the madrasa's page and Al Fayez Media's two (the madrasa's own channels); the founder's page is left out because it is a person's page, not the organization's. *Other options:* include the founder's page too; or only the madrasa's own Facebook page.

**D1-2. Which picture is `image`?** *Choice:* `/images/brand/share.jpg`, the share picture every page already uses (the logo on white, 1200x630). *Other option:* one of the madrasa's photographs from the gallery (for example the office room), which would show the building rather than the logo.

**D1-3. Names and address in `structuredData`.** *Choice:* the name exactly as each page's title gives it (English "Markazu Faizil Quran Al-Islami Dhaka", with the hyphen, as the page and its title write it; `content/site.json` spells it without the hyphen, "Al Islami"); the street address as each page's top address line writes it, with the postal code 1216 and country BD. *Other option:* the spelling of `content/site.json`.

**D1-4. Where the founding year and the coordinates come from.** *Choice:* read from content, not typed into code: the year from the Bengali description ("২০১৪ সালে প্রতিষ্ঠিত"), the coordinates and the map link from the contact section's map (`ll=23.7900004,90.3424628`, the embed switch removed). A content change that drops them fails the build, so the structured data cannot silently go wrong.

**D1-5. The check runs in CI.** The test that each home page has exactly one JSON-LD block, that it parses and that its addresses are absolute https is `npm run check:seo` on the built pages (with the Production address), added to CI after `check:share`, plus a unit test of the data. *Other option:* a Playwright test, which CI does not run.

**D1-6. Where "MFQI" could appear once on the page (not added; brief d).** Two places that change no approved layout:
1. The footer's copyright line ("© ২০২৬ মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা · সর্বস্বত্ব সংরক্ষিত"): "(MFQI)" after the name, on all three pages. It is small text in one line that already wraps on phones.
2. The site name in link previews (`og:site_name`, `src/lib/share-metadata.ts`), the line that shows above the title when a page is shared on Facebook or WhatsApp: "মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা (MFQI)" and its English and Arabic forms. Nothing on the page itself changes.
Neither is done; both need the owner's word.

## Item 2 · Phase 4, email and PDF

**D2-1. "The registration number in a gold box" (docs/03).** DESIGN.md version 2 has no gold; the reference PDF's green and gold are from before the logo colors. *Choice:* the PDFs and emails use DESIGN.md's light values only (the dark band `#0A3F52`, lime `#B7D748` as the one accent, teal, the status colors), kept in `src/lib/print-colors.ts` and checked against `globals.css` by a test. The number sits in a lime box with dark band text (prints as a light grey box in black and white). *Other options:* a lime outline on white; or the reference's gold, which would add a color DESIGN.md does not have.

**D2-2. The application PDF is two A4 pages.** Every answer at a readable size (values 10.5pt) does not fit one page with the signatures and the office block. *Choice:* page 1 holds the header, number, photo and all answers up to the present address; page 2 the previous education, the pledge line, the two signature lines and the office block; each page has the footer sentence and "পৃষ্ঠা ১/২". *Other options:* smaller type (about 8.5pt) to force one page; or leave out empty optional answers.

**D2-3. What the result sheet lists under "what to bring".** docs/03 asks for it but gives no list. *Choice:* "this result sheet's print copy" (new words) and then the old site's list of documents for admission (`content/home/bn.json` → `admission.documents`). That list is still open (I-20, it differs from /apply's list); when the owner settles I-20, the sheet follows. *Other options:* /apply's "আবেদনের আগে যা হাতের কাছে রাখবেন" list; or no list until I-20 is settled.

**D2-4. The registration email's table.** messages.json gave the registration email no rows, but docs/03 describes one layout with a table for every email. *Choice:* three rows, with labels that the other emails already use: নিবন্ধন নং, ছাত্রের নাম, বিভাগ ও জামাত. *Other option:* no table in the registration email.

**D2-5. The result sheet before publication.** *Choice:* `/api/pdf/result/<token>` answers 404 until `result_published_at` is set and the status is passed, failed or admitted. The staff exception ("unless the request carries a staff session", docs/04) needs `requireStaff`, so it comes with Phase 5. *Other option:* none sensible; this is what docs/04 says.

**D2-6. Emails without SMTP, locally.** docs/04 said an email is "printed to the terminal in development"; that would put an applicant's name and address in a log, which CLAUDE.md §5 forbids. *Choice:* the terminal shows only the kind ("email skipped (no SMTP_HOST): registration"); for tests, `MAIL_CAPTURE_DIR` writes each email as `.eml` and `.html` to a local folder (refused when `VERCEL` is set). docs/04 and `.env.example` updated. *Other option:* print the subject too (it holds the registration number).

**D2-7. Attachment names.** *Choice:* Latin, `MFQ-26-0042.pdf` and `MFQ-26-0042-result.pdf`: every mail program and phone shows them, and the registration number stays Latin as CLAUDE.md §4 says. *Other option:* a Bengali file name ("ভর্তি আবেদনপত্র MFQ-26-0042.pdf"), which some mail programs garble.

**D2-8. The status link in the email footer.** messages.json's footer names the status page; it is built in Phase 7. *Choice:* the link points to `/status` already (it shows the 404 page until Phase 7 is merged; the branches are stacked, so Phase 4 reaches production only with or after Phase 7 if the owner merges in order). *Other option:* leave the footer's last sentence out until Phase 7, which changes approved-to-be wording.

**D2-9. The result sheet's footer line.** docs/03 gives the application PDF a footer sentence but none for the result sheet. *Choice:* the madrasa's name (from the email signature) on every page, no new words. For a pass, the bold line above the signatures says to bring the sheet by the deadline (new words, STRINGS.md). *Other option:* no footer.

**D2-10. Sending happens in `after()` as docs/04 says; it is best effort.** Next's documentation says an `after()` callback is not retried and stops if the function reaches its time limit or the server stops. *Choice:* kept as planned (SMTP timeouts 10 s / 10 s / 20 s keep it far inside Vercel's limit); a failure is logged as `failed`, and staff can resend from the email log in Phase 6. Not covered: a server that stops in the middle leaves no log row for that email. *Other option:* a queue (Vercel Queues or a database table polled by a schedule), a bigger change for later if the email log shows gaps.

**D2-11. I-21 (the doubled "ভর্তি পরীক্ষা" in the cancellation message) is not reworded.** The owner wrote "to fix when the emails are reviewed"; the wording is the owner's to choose. *Choice:* unchanged, still open in docs/10, flagged in the report. A possible wording, not applied: "ভর্তি পরীক্ষায় অংশগ্রহণ না করায় আপনার নিবন্ধনটি বাতিল করা হলো।"

**D2-12. The success page always says the copy was emailed.** The approved sentence "আবেদনপত্রের কপি আপনার ইমেইলে পাঠানো হয়েছে" shows even if the email later fails (the page cannot wait for the email, which is sent after the answer). *Choice:* as the owner asked (show the sentence again); the download button beside it gives the same PDF at once. *Other option:* softer wording ("পাঠানো হচ্ছে"), new words for the owner.

## Item 3 · Phase 5, staff admin

**D3-1. The authenticator is enforced in the database too.** docs/05's policy helpers checked only that the person is an active staff member; a session that had passed the password but not the code could read applications through the API. *Choice:* a new migration makes `private.staff_role()` and `private.is_staff()` require `aal2` while `settings.mfa_required` is on (`private.aal_ok()`), and adds `public.my_access()` so the sign-in screens can still see who the person is before the code. docs/05 updated; database tests cover both levels. *Other option:* check `aal2` only in `requireStaff` (the app), as docs/04 says; weaker, because the API answers without the app.

**D3-2. The session limits are kept by the app.** docs/06: 8 hours, and 1 hour without activity, "Supabase setting on a paid plan; until then enforced in `requireStaff`". *Choice:* `requireStaff` ends a session 8 hours after the sign-in time written in the token; `proxy.ts` renews an httpOnly cookie on each admin request and ends a session whose last request was more than an hour ago. docs/06 says how. *Other options:* a `last_seen` column in the database (a write on every click); or nothing until a paid plan.

**D3-3. Disabling a member bans their Auth account.** docs/06 named `auth.admin.signOut`, which needs the member's own token. *Choice:* disable = `staff.is_active` off (checked on every request, so access ends at once) plus an Auth ban, lifted on enable; remove = the staff row deleted (the trigger logs it and keeps one super admin), then the Auth account deleted. docs/06 updated. *Other option:* only `is_active`, leaving sessions refreshable until they expire.

**D3-4. The sidebar's department counts.** docs/07: "one link per active department with its count". *Choice:* the count of all applications in that department (every status, cancelled included, as the list it opens will show by default); the pending count is the badge on "আবেদনসমূহ" itself. *Other options:* count only the open ones; or the pending ones.

**D3-5. The dashboard's first row is built now.** Phase 7 builds the dashboard; Phase 5 needs a home for the admin. *Choice:* `/admin` shows Phase 7's first row already (the total and one card per department with its line icon, count, name and "তালিকা দেখুন"), and "এখনও কোনো আবেদন আসেনি।" when there are none. *Other option:* an empty welcome page until Phase 7.

**D3-6. Links to later screens.** The menu has আবেদনসমূহ (and the department links), পরীক্ষা ও ফলাফল, ইমেইল লগ and কার্যক্রমের ইতিহাস, whose screens come in Phases 6 and 7. *Choice:* the links are there now and show the 404 page until then; the branches are stacked, so they reach production only with or after those phases if merged in order. *Other option:* hide them until their phase.

**D3-7. Who sees which menu items.** From docs/01 → "Roles": everyone sees ড্যাশবোর্ড, আবেদনসমূহ and পরীক্ষা ও ফলাফল (the examiner enters marks); managers also ইমেইল লগ and সেটিংস; the super admin also কার্যক্রমের ইতিহাস and ব্যবহারকারী. A page a role may not use shows "অনুমতি নেই" and the way back, even when opened by its address.

**D3-8. A password set by an invitation or reset link is not in the audit log.** At that moment the session has passed only the emailed link (`aal1`), and the database's rules (D3-1) refuse it until the authenticator. *Choice:* not logged by the app; Supabase's own Auth log records it, and the next sign-in is in the audit log. A password changed from My account is logged. *Other option:* log it with the secret key under a system name, which docs/06's "who did it" does not fit.

**D3-9. The registration switch asks first.** docs/02 does not say. *Choice:* turning registration on or off opens a short confirmation (new words), because closing it stops families mid-form at once. The MFA rule switch acts at once and shows a warning while off. *Other option:* no confirmation.

**D3-10. Adding a class opens a dialog.** *Choice:* each department in Settings has one "জামাত যোগ করুন" button that opens a dialog with the name field; the new department field stays inline at the end of the list. On phones each name has its own line with its five buttons under it. *Other option:* an inline field under every department (tried; the page became very long).

**D3-11. Re-inviting someone who has not yet accepted.** *Choice:* if Supabase sends the invitation again and the person is already on the team, the screen says the invitation was sent and changes nothing else. Not provable on the stand-in, which refuses a second invitation to the same address.

**D3-12. A reset for a member who has an authenticator.** If Supabase refuses the new password until the authenticator's code (`insufficient_aal`), the page asks for the code and returns to the password page. Whether the real project asks this is not known here; the stand-in does not.

**D3-13. The queue addition: hiding the parts above the form.** *Choice:* when the server answers "closed" to a form opened earlier, the form shows the closed notice (as before), sets an attribute on the page, and the parts marked `data-open-only` hide through one CSS rule (the "চলছে" pill, the intro sentence, the steps, "what to keep ready" with the statement); the page scrolls to the top, where the header and the notice now stand together, as on the closed page. *Other option:* reload the page (it would show the closed page, but the cached static page can lag a moment behind the database).

## Item 4 · Phase 6, applications

**D4-1. The list reads through database functions, not table joins.** *Choice:* five security-invoker functions (`admin_applications`, `admin_application_rows`, `admin_application_ids`, `admin_email_log`) and one definer (`application_history`) in a new migration; one filter (`private.application_matches`) serves the page, "select all matching", the CSV and the bulk emails, so the count a button shows is the count it acts on. RLS still decides every row. *Other option:* PostgREST joins and `or=` filters from the app (more code paths, and the e2e stand-in cannot emulate them).

**D4-2. Who sees the history.** docs/02 shows a history on the profile; `audit_log` is readable by the super admin only (docs/05). *Choice:* the profile's history comes from `application_history()`, which managers (super admin, admin) may call; it leaves out "আবেদন দেখা হয়েছে" (every view) and the `email_sent` audit rows (the email rows already show each email). The examiner sees no history. The full audit log stays the super admin's (Phase 7's screen). *Other options:* super admin only; everyone.

**D4-3. What Phase 6 leaves to Phase 7.** The prompts split the work: mark absent, save result, publish results and confirm enrolment are Phase 7's. *Choice:* the profile's "next action" shows, by status: pending → "পরীক্ষার তারিখ দিন"; exam scheduled → "তারিখ বদলান"; absent or cancelled → "পুনর্বহাল করুন"; for the other statuses "এই অবস্থায় এখানে করার মতো কোনো কাজ নেই।" until Phase 7 adds its buttons there. Cancel and delete are under it for the roles that may.

**D4-4. Which emails can be sent again.** *Choice:* the registration email always, and the email of the current status; the result emails only once the result is published (the family must not learn it earlier, docs/01). The email log's "আবার পাঠান" is on failed rows only. *Other option:* any of the seven at any time.

**D4-5. The CSV.** docs/02 says "CSV export" without columns. *Choice:* every form field under the form's own label, then the office fields under their paper-form labels; dates as `YYYY-MM-DD` (exam date with `HH:mm`) in Dhaka time; statuses and choices in Bengali words; a BOM so Excel shows Bengali; cells starting with `=`, `+`, `-`, `@` are prefixed with `'` (formula injection). Left out: the PDF access token, the photo path and the office note. At most 5000 rows at once. Each export is logged with the count and the filter. *Other options:* raw stored values; include the note.

**D4-6. Restore.** *Choice:* absent or cancelled → pending; the cancel reason is cleared; the old exam date stays on the row (visible on the profile) until a new date is given. If the same student already has another live application this session, the database refuses and the screen says so. *Other option:* clear the exam date too (the database trigger allows either).

**D4-7. Photos on the admin.** *Choice:* signed URLs valid 60 seconds, made with the secret key, shown in a plain `<img>`; `next/image` is not used for them because its optimiser keeps images in a shared cache (CLAUDE.md: applicant data is never cached). *Other option:* `next/image` with `unoptimized`.

**D4-8. The mail pace is kept by the browser.** docs/04: batches of 10, and `MAIL_MAX_PER_MINUTE`. *Choice:* the dialog sends the next batch only when the last minute's count allows (the default 20 a minute), says it is waiting, and must stay open until the summary; failed ones can be retried. *Other option:* wait on the server inside each call (longer requests, nearer Vercel's limit).

**D4-9. Each email is in the audit log too.** docs/06: "every … email … is recorded with who did it". `email_log` records who sent it; *choice:* an `email_sent` audit row as well, so the super admin's log is complete in one place.

**D4-10. View logging.** *Choice:* each render of the list (with the filter and how many rows were shown) and of a profile adds an audit row. A refresh adds another. *Other option:* log once per session (would need state the server does not keep).

**D4-11. Export the whole filter.** *Choice:* besides "export the selected rows", the super admin has one button above the list, "ফিল্টারের সব {count}টি এক্সপোর্ট করুন", so a whole tab can be exported without selecting. 

**D4-12. No session filter.** docs/02 lists the filters; the app has one session at a time. *Choice:* no session filter now (the CSV has a session column). Add it when a second session's rows exist.

**D4-13. The examiner's list.** *Choice:* the examiner sees the list and the profiles read only: no selection boxes, no email, message, schedule, cancel, note or history (docs/01: the examiner records results, which is Phase 7's exam-day screen).

**D4-14. The table's row actions are icons.** At 1440 the table did not fit with three labelled buttons per row. *Choice:* in the table, the email, message and details buttons show only their icons, each with its full name for screen readers and as a tooltip ("ইমেইল: {name}" …); the cards on phones keep the words. The exam column shows the date only (the time is on the profile).

**D4-15. Sample data.** *Choice:* `tests/e2e/sample-applications.ts` makes 200 made-up applications (Bengali names put together at random, mobile numbers in the right format, districts from `content/locations.json`, `guardianNNN@example.com`) with every status and the columns each status needs; only the local stand-in loads it, when started with `STAND_IN_SAMPLES=200`. Nothing seeds the real database.

## Item 5 · Phase 7, exam day, results, /status, dashboard, audit log

**D5-1. The exam-day "table" is one card per applicant.** docs/02 asks for "a compact table built for fast entry". Seven inputs per row do not fit a table row at 1440 with the sidebar, and not at all on a phone. *Choice:* one card per applicant, the inputs on one line at 1440 (six columns), two columns on a phone; each card saves on its own with a spinner and "সংরক্ষিত". *Other option:* a wide table that scrolls sideways.

**D5-2. A published result is not changed from the exam-day screen.** docs/05's status rules let the examiner change passed ↔ failed; docs/01 says the family learns the result only on publication. *Choice:* once `result_published_at` is set, the exam-day card shows the marks and "প্রকাশিত", and `saveResult` refuses ("ফলাফল প্রকাশিত হয়ে গেছে, তাই বদলানো যাবে না।"). A manager who must correct one cancels and restores it (Phase 6), which leaves an audit trail. *Other options:* let managers edit after publication (the family would get a second, different result email); let anyone edit.

**D5-3. Who may be enrolled.** *Choice:* "ভর্তি নিশ্চিত করুন" (managers) on the profile for a passed application whose result is published, and for an old (পুরাতন) student who is pending or scheduled (docs/05 lets old students skip the exam). দাখেলা নং is required, রশিদ ও বহি নং optional (the paper form's two office boxes); Bengali digits are stored as Latin, like every stored number. The "admission confirmed" email is a checkbox, on by default. *Other option:* enrolment only after a published pass.

**D5-4. The bulk actions live on the exam-day screen.** docs/02 also lists "অনুপস্থিত চিহ্নিত করুন" and "ফলাফল প্রকাশ করুন" in the applications list's bulk bar. *Choice:* both are on the exam-day screen, per date ("এই তারিখের সব ফলাফল প্রকাশ করুন", "যারা আসেনি সবাইকে অনুপস্থিত চিহ্নিত করুন"), using the same batches of 10, mail pace, progress bar, summary and "retry the failed ones" as Phase 6's scheduling; the list's bulk bar keeps only scheduling and CSV. The Server Actions take any ids, so adding them to the list's bar later is small. *Other option:* add them to the list's bar now (two more ways to do one thing).

**D5-5. A retry after a failed email.** *Choice:* "ব্যর্থগুলো আবার চেষ্টা করুন" after publishing or marking absent sends the email again to rows the first pass already changed (it does not change them twice). *Other option:* send the email again from the profile one by one (still possible).

**D5-6. "Exam taken" in the charts wears the total's blue.** DESIGN.md §10's eight colours have none for "পরীক্ষা দিয়েছে". *Choice:* that series uses the "Applications (total)" colour; absent, passed and failed keep theirs; the legend and the table view name every series. *Other option:* a ninth colour (not in the validated set).

**D5-7. Charts without animation.** *Choice:* the bars appear at once (no grow-in); the numbers are the point, and it suits reduced-motion settings. *Other option:* Recharts' default animation.

**D5-8. One name per table toggle.** Five "টেবিল আকারে দেখুন" buttons on one page sounded the same to a screen reader. *Choice:* each is named "{টেবিল আকারে দেখুন}: {chart title}" for assistive technology; the visible words stay as written. No new words.

**D5-9. The dashboard's session filter shows only when there are two sessions.** *Choice:* a session select at the top (current session by default) appears once the database holds applications of more than one session. *Other option:* always show it, with one choice.

**D5-10. /status reads `?reg=` after the page loads.** The plan said `useSearchParams` inside `<Suspense>`; that would leave the form out of the static HTML (only the fallback is prerendered) and slow the first paint. *Choice:* the whole form is in the static page, and the number is written into the field once the page runs. Same result for the family, faster page.

**D5-11. /status is not indexed.** Like `/apply/success`, it shows nothing until a family looks up its own application. *Choice:* `noindex, follow`; the footer already links to it. *Other option:* index it.

**D5-12. /status's limits.** *Choice:* 15 checks per IP per 10 minutes (docs/06), its own Turnstile action "status", the same honeypot and 3-second rule as the form; a bot gets the same "not found" message as a wrong pair. The answer shows the student's name (proof the right application was found), the details docs/02 lists, and the access token's PDF links. *Other option:* hide the name.

**D5-13. /status's JavaScript budget.** docs/00 has no budget for `/status` (it did not exist). *Choice:* the same 190 KiB as `/apply`, the other public page with a form and Turnstile, written into `scripts/js-budget.ts` and docs/00 as **proposed** for the owner to confirm. Measured: **172.1 KiB** after Turnstile was made to load on the first touch of the form (it was 199.8 KiB when Cloudflare's script loaded at once, the box being in the first screen). *Other option:* the sub-pages' 150 KiB, which /status cannot meet with a form (the framework and layout alone are 146.7 KiB).

**D5-14. The audit log's details column.** *Choice:* only what a person can read, in Bengali: marks for a saved result, the member's name for user changes, the email's kind and outcome, a count for views and exports; never ids or raw keys. The status change is already in the action's words ("অবস্থা বদলেছে: … থেকে …"). *Other option:* the raw JSON.

**D5-15. The exam-day card keeps what was typed after a refused save.** React resets a form after its action; the examiner would lose the marks when one field was wrong. *Choice:* the card sends from a transition, so a refused save keeps every value and shows the error on its field.

## Item 6 · The multi-page site (branch `site/pages`)

**D6-1. The bulk-scheduling test waits longer** (owner, 2026-12-15). `tests/e2e/applications.spec.ts`, "bulk scheduling": the wait for the pace notice went from 30 to 90 seconds, and the test's own limit from 180 to 300 seconds. What it checks is unchanged. On a loaded computer the first two batches of 10 emails took about 26 seconds (2026-12-15, morning). Run alone, the same build took 13 seconds and passed.

**D6-2. Links name pages, not anchors.** `content/home/data.json` → `nav`, `hero.buttons`, `world.href` and `footer.quick` now hold page names (`about`, `admission#syllabus`); `src/lib/site-pages.ts` turns each into the page in the visitor's language (`/about`, `/en/about`, `/ar/about`). The schema accepts only the eight pages, each with an optional anchor. *Easy to undo:* one list.

**D6-3. The hero's third button and the world-stage flags.** "ভর্তি সিলেবাস" goes to `/admission#syllabus` (the syllabus panel keeps its id), as the plan says. The seven flags go to `/achievements#achievements`; on that page this is a jump within the page.

**D6-4. The current page in the header** is marked with `aria-current="page"`, in the primary color with a 2px underline, the look the old in-page highlight had. The `:target-current` style and `scroll-target-group` are removed: the links are no longer in-page. The footer's quick links mark the current page the same way (white, underlined).

**D6-5. The world stage on the achievements page** no longer overlaps what is above it. Under the hero it was pulled up 112px into the dark band; after the page header that would cover the intro line. *Choice:* the section's usual space above and below (`sectionY`); its panel, flags and chips are unchanged.

**D6-6. The state receptions card, on its own** (achievements page, its own surface band). Same markup, bullets and start alignment; the title is now the section's H2, at the card's own size (`text-2xl`). The size-fitting that shrank its list to the height of two video cards (`RECEPTIONS_SIZE`, `lg:text-sm`) is gone, because the cards are not beside it any more; the card is at most 760px wide and centered. The press's two video reports take two columns from 761px.

**D6-7. The press on the media page sits on the page background** (`Press onPage`), so it does not run into the media's surface band; its two cards then take `--bg-surface` (DESIGN.md §7: a card is the opposite of its band). On no other page is the press shown.

**D6-8. The support box and the FAQ are two sections.** `Support` (id `support`) on the contact page and `Faq` on the admission page, each with its old markup. The FAQ keeps the old id `support-faq`; the support box's `role="region"` became its own `<section>`.

**D6-9. Departments and board results follow each other on the page background.** Both were drawn for it (their cards are `--bg-surface`), so neither got a band; their own section spacing separates them.

**D6-10. Page titles add no words:** "{menu name} | {the madrasa's name as the home title gives it}", for example "পরিচিতি | মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা (MFQI)".

**D6-11. The gallery glimpse's pictures lead to the gallery for a pointer only.** They are `aria-hidden` and out of the Tab order; the "সব ছবি দেখুন" button is the one link a keyboard or screen reader meets. Six links to the same page would add six stops and six repeated names.

**D6-12. New cards take the opposite fill of their band** (DESIGN.md §7), and the routine table, on a page-background band, is `--bg-surface`. New sections alternate surface and page bands with the existing sections around them.

**D6-13. Year groups** take each card's year from its Bengali competition line (else its note), read with Latin digits; a test checks the three languages give the same year. The year is shown in each page's own digits (`formatNumber`), like the other numbers on that page.

**D6-14. Lighthouse on this computer, per page.** One run per address with the CPU throttle calibrated to this machine (4 × benchmark index / 1500 ≈ 1.0) and `/pledges` in the same run as the reference. LCP, CLS and the JavaScript sizes are read as they are; TBT varies from run to run here by more than any page difference, so it is compared with `/pledges` and CI's Lighthouse gives the numbers that count.

**D6-15. The first pictures of the media and gallery pages load at once.** On the old home page the press and the gallery were far down; now each opens its page, and Lighthouse found `/media`'s LCP was the first press video picture, lazy, at 3.5–4.2 s. *Choice* (next/image's own advice for an above-the-fold picture): those pictures are `loading="eager"` and the first one `fetchPriority="high"`: the two press video pictures on `/media` (`VideoCard eager`, through `Press onPage`) and the gallery's first picture. (The gallery's second large picture was eager at first; it shared a phone's bandwidth with the first, and `/gallery` measured LCP 2.07 s on three runs, over the 2.0 s budget. It is lazy again.) No other picture changes; the home page still preloads only the hero logo.

**D6-16. Fonts: one Anek Bangla declaration.** Measuring `/gallery` (LCP 2.07 s on three runs, over the 2.0 s budget) showed every public page, since before this branch, downloading Anek Bangla's two files twice (about 195 KiB) and preloading the Arabic text font Noto Naskh Arabic (92 KiB) on Bengali and English pages. The cause: the build merges font CSS across pages, and a second, not-preloaded Anek Bangla for `/ar` declared the same family later, so it won. *Choice* (docs/00-PERFORMANCE.md §3 as written; easiest to undo): the second declaration is removed; `/ar` uses the one every page uses (it already preloaded those files). That alone also stops the Bengali and English pages preloading Noto Naskh Arabic. `/apply` and `/status` still preload it (they share Amiri's CSS chunk with `/ar`). `experimental.cssChunking: "graph"` would separate them, but measured `/ar` at 2.60–2.63 s on five runs against 1.61–1.62 s without it, so it is not used; Phase 8 looks for another way. Five runs each after the change: `/` 1.54 s, `/ar` 1.62 s. New `npm run check:fonts` in CI; a planted fault (a duplicate face and an Arabic preload on `/pledges`) makes it fail. `/gallery` stays at LCP 2.07 s in the local simulation, from the bytes before its first picture (two fonts, the CSS and a 46 KiB picture at the owner's quality 90, D2C) on the simulated slow 4G connection.

**D6-17. The old-site check across all pages: what it allows, and one card tag for the owner.** `npm run check:old-site` compares without white space (the pages set a handle or a number in its own tag, which moves spaces but no characters). It allows, each with its reason in the script: the top bar's short address (top bar removed by the owner, 2026-12-12), the footer's third line checked as its two halves (split by the owner, 2026-12-12), and the contact form's "sent" note, which must be in the page's data because it shows only after the message is prepared. *For the owner:* winner card 7's old tag "মালয়েশিয়া বাছাই" has not been shown since Phase 2B (the card shows its country "মালয়েশিয়া" from the country list and "(বাছাই)" in its rank, "১ম স্থান (বাছাই)"). The earlier source test did not check card tags; this check found it. It is listed as a known exception, not changed, because the card's look was approved; if the owner wants the old tag back on that card, it is a one-line content change.

**D6-18. The contact page's map loads when asked.** On `/contact` the map box is on the first screens, so its lazy iframe loaded Google Maps for every visitor: 13 of Google's scripts, about 440 KiB, and the page measured 588.9 KiB of JavaScript against its 150 KiB budget (on the old one-page site the map was far down and never loaded on the first screen). *Choice* (budget first, docs/00; the platform before scripts, docs/00 §3): the same box, with its 4px green or lime border, first shows a map pin and one button, "মানচিত্র দেখুন" / "Show the map" / "عرض الخريطة" (new words, `STRINGS.md`); pressing it opens a `<details>` and loads the old map in place. No script of ours. The address, phones and email stay beside it as before. To undo: put the iframe back without the `<details>`.

## Item 7 · Phase 8, pre-launch (branch `phase-8/pre-launch`)

**D8-1. The Content Security Policy is static, also on the admin.** `docs/06-SECURITY.md` asks for a static policy on the public pages and a nonce-based one on `/admin` from `proxy.ts`. Next.js's own guide (bundled, "Content Security Policy") says partial prerendering is incompatible with nonces, because the scripts of a prebuilt shell never receive the nonce; this project renders with partial prerendering (`cacheComponents`), and the admin pages are prebuilt shells with the session read inside them. A nonce policy would block those scripts, or the whole admin would have to be rendered on every request (a larger change, not made the night before a demonstration). *Choice* (the documents as far as the framework allows; easiest to undo): one static policy each for the public pages and the admin (`src/lib/security/csp.ts`, sent from `next.config.ts`). Only this site's scripts plus Cloudflare Turnstile; frames only Turnstile and, on the public pages, the Google map; images only this site plus, on the admin, the Supabase project's signed photo URLs; forms only to this site plus, on the public pages, WhatsApp (the contact form without JavaScript); no plugins, no `<base>` change, never framed. Inline scripts stay allowed, because Next.js puts each page's data in inline scripts. *For the owner:* a nonce policy for the admin means rendering the admin fully on each request; say if you want it, and it is a follow-up of its own.

**D8-2. The pre-launch checks as scripts.** The HTTP checks of `docs/06-SECURITY.md` (1, 2, 9, 10) are `npm run check:prelaunch`, read-only and with the publishable key only, so the owner can run the same script against the real project (`GO-LIVE.md`). Check 8 is `npm run check:secrets`, in CI after the build. The stand-in runs the public functions as the service role and keeps uploads in memory, so it cannot prove 2 and 10 over HTTP: here 2 is proven by the database tests on the real migrations, and 10 only on the real project.

**D8-3. The scroll-entrance test reads a paused fade as "hidden"; corrected, not loosened.** With the CSP in place, 4 of the 24 "motion on" tests in `tests/e2e/reveal.spec.ts` failed, and the same pages failed as often with the CSP removed in the browser (4/6 and 5/6 runs), so the CSP is not the cause. The elements named all had their "revealed" class, at opacity 0.85–0.99, inside a `content-visibility: auto` section the page had already scrolled past: Chrome pauses a fade in a section that is off screen and resumes it when the section is seen again. Brought back into view, each reached opacity 1. Visitors see nothing wrong: the fade finishes when they look. *Choice:* the test now requires that every element is revealed during the one pass (as before), then scrolls any element still mid-fade back into view and requires it fully shown (as before). A planted element that is never revealed is still caught (proven).

**D8-4. The admin's user menu: its name now starts with the name it shows.** axe (`label-content-name-mismatch`, WCAG 2.5.3) on every admin screen at 1440: the button shows the staff member's name but was named "ব্যবহারকারী মেনু" only, so someone using voice control could not open it by saying what they see. The `aria-label` is gone and "ব্যবহারকারী মেনু" follows the name as screen-reader text. No new words, no change to the look.
