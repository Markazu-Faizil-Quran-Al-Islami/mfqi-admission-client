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
