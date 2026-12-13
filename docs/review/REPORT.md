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
