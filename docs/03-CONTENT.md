# 03 · Content

All visible text lives in `content/`. Components never hold copy.

## Files

| File | Holds |
|---|---|
| `content/site.json` | The madrasa's name in three languages, address, phones, the public email, the logo path, registration-number format, the Arabic lines allowed as calligraphy |
| `content/form.json` | Every section and field of the admission form: label, Arabic label, type, required, limits, database column, where the field comes from |
| `content/pledges.json` | The application statement, the guardian's five points, the student's seven points, the two consent sentences |
| `content/locations.json` | 8 divisions and their 64 districts |
| `content/messages.json` | Wording of the seven emails and six WhatsApp templates; Bengali labels of statuses and roles |
| `content/home/bn.json`, `content/home/en.json`, `content/home/ar.json` | The home page's words in Bengali, English and Arabic: one shape, one Zod schema, copied character for character from the old site (`docs/handoff/old-site/`). Each carries `"reviewed": false` and a `_source` line naming the old site and the date it was read (2026-12-11). Created in Phase 2A (`11-HOMEPAGE.md` §7) |
| `content/home/data.json` | What does not change with language: links, picture paths and sizes, YouTube ids, filter categories, the order of cards |
| `content/pages/apply.json` | The words for the top of `/apply` (Phase 3), moved unchanged from the old admission landing page (`content/pages/home.json`, removed in Phase 2A): the intro, the registration open and closed words, the five steps and the "keep ready" list |
| `content/pages/legal.json` | Pledges page intro, terms, privacy |
| `content/departments.sample.json` | Sample departments and classes for local work and tests only |

Admin interface text (menu items, table headers, button labels, toasts) goes in `content/admin.json`, created in Phase 5 with the same rules.

The loader (`src/lib/content/`) imports the JSON statically and validates each file with a Zod schema at build time, so a missing key fails the build, not a page.

## Rules

- **Languages (`01-PROJECT.md` → H-6).** The home page is in Bengali, English and Arabic; everything else a person reads is Bengali: the admission form, status page, pledges, terms, privacy, admin, emails, PDFs, WhatsApp messages, error messages. Bengali wording is plain, respectful and official; address the reader as "আপনি". No English words where a common Bengali word exists (ইমেইল, মোবাইল, WhatsApp, PDF stay as they are).
- **Digits and dates:** Bengali digits for people, through one helper module (`src/lib/bn.ts`: `toBn`, `toEn`, `formatDate`, `formatDateTime`, `formatExamDate`, `normalizeMobile`). Dates with `Intl.DateTimeFormat("bn-BD", { timeZone: "Asia/Dhaka" })`. Registration numbers, emails and URLs stay Latin. Weeks run Saturday to Friday.
- **The pledges are the madrasa's words.** Never reword, shorten, merge or reorder the points in `pledges.json`. The file notes the one adaptation (the blanks of guardian point 1).
- **`{{TODO: ...}}`** marks a fact nobody has supplied. In preview mode the page shows it highlighted; never replace it with a guess. The list is in `10-OPEN-ITEMS.md`.
- **`"reviewed": false`** marks wording the madrasa has not approved yet. Never set it to `true` yourself.
- **The home page says what the old site says, in all three languages, and nothing else** (`11-HOMEPAGE.md` §1). Copy every string character for character from `docs/handoff/old-site/`; never reword, shorten, merge, translate again or "improve" any language. The English and Arabic are the madrasa's own translations. The only changes: emoji and arrows are dropped (a line icon replaces a symbol that carried meaning) and HTML inside a string becomes structured content. The only new words are those of `11-HOMEPAGE.md` §6. `tests/content/home-source.test.ts` proves nothing was lost.
- **Arabic:** only the old site's Arabic text (on `/ar`), the lines in `site.json` and the `label_ar` / `title_ar` values of `form.json`, exactly as written, with `dir="rtl"` and `lang="ar"`. Fonts by `DESIGN.md` §4: Aref Ruqaa for the name, Amiri for headings and the form's Arabic labels, Noto Naskh Arabic for text on `/ar`.
- **Placeholders** in `messages.json` (`{reg_no}`, `{student_name}`, `{exam_date}` …) are filled on the server; every value is HTML-escaped in emails.

## Launch gate

`npm run content:check` (script `scripts/check-content.ts`, built in Phase 0) prints three lists: `{{TODO}}` markers, files with `"reviewed": false`, and placeholders used in `messages.json` that the code does not supply. With `CONTENT_MODE=production` it exits with an error while the first two lists are not empty, and `npm run build` runs it first. Preview deployments use `CONTENT_MODE=preview`.

## Emails

Seven emails, all in `messages.json` → `emails`:

| Key | Sent when | Attachment |
|---|---|---|
| `registration` | Right after a successful application | Application PDF |
| `exam_schedule` | The office sets or changes the exam date | Application PDF |
| `absent_cancelled` | The applicant is marked absent | none |
| `result_passed` | A pass result is published | Result sheet PDF |
| `result_failed` | A fail result is published | Result sheet PDF |
| `admission_confirmed` | Enrolment is confirmed | none |
| `cancelled` | The office cancels an application | none |

Layout: one HTML template with inline styles (email clients ignore stylesheets): the dark green header with the Arabic and Bengali names, a white body, a table of label/value rows, a notice box, one button, the footer with phones and the status link. A plain-text version of every email is sent with it. Subject lines start with the matter, end with the registration number.

## PDFs

Two documents, A4, Bengali, generated on the server with pdfkit and the fonts in `assets/fonts/` (`reference/pdf-bengali.ts.txt` is a tested example):

1. **ভর্তি আবেদনপত্র** — the header band of the paper form (Arabic, Bengali, address, phones), title, registration number in a gold box, photo, every answer in the form's sections, a line that both pledges were accepted online, signature lines for student and guardian, and the empty "অফিস কর্তৃক পূরণীয়" block. Footer: "এই আবেদনপত্রটি প্রিন্ট করে ভর্তি পরীক্ষার দিন সঙ্গে আনুন।"
2. **ভর্তি পরীক্ষার ফলাফল পত্র** — header, student's details, the result (উত্তীর্ণ / অনুত্তীর্ণ), marks and total, the assigned class, the examiner's remark, for a pass the last date to enrol and what to bring, signature lines for the examiner and the muhtamim.

A Latin value (registration number, email) is set in Helvetica; Bengali in Noto Sans Bengali; Arabic in Amiri with the `rtla` feature. Never mix scripts in one text run.
