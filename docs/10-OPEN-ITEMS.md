# 10 · Open items

What is still missing. Nothing here may be guessed. When an item is answered, put the value in the file named and move the row to "Closed" with the date.

## Information needed from the madrasa

| # | Item | Goes into | Blocks |
|---|---|---|---|
| I-3 | The session label as the madrasa writes it (শিক্ষাবর্ষ: Hijri, Gregorian, or both) | `/admin/settings` | Launch |
| I-5 | The WhatsApp number the office sends from, and who operates it | `content/site.json` | Phase 6 |
| I-6 | The hosting's SMTP details and **hourly sending limit**; the sending address (for example `admission@…`) and the reply-to address | `.env`, `MAIL_MAX_PER_MINUTE` | Phase 4 |
| I-8 | Entrance exam: default place, usual time, total marks; is there a pass mark or does the examiner decide each case | `/admin/settings`; D-7 | Phase 7 |
| I-9 | How many days a passed student has to enrol | `/admin/settings` (default now 7) | Phase 7 |
| I-11 | How long applications that did not end in enrolment are kept | `content/pages/legal.json` → privacy | Launch |
| I-12 | The pledges compared word for word against the paper form by someone at the madrasa (they were typed from a photo of the form) | `content/pledges.json` → `reviewed` | Launch |
| I-13 | Who the first users are: names, emails and roles (at least two super admins) | `/admin/users` | Phase 5 live test |
| I-15 | Approval of the words that are not on the old site (`11-HOMEPAGE.md` §6: the admission button, menu, close, lightbox, theme switch, language label, news strip pause, skip link, back to top, footer system links) in Bengali, English and Arabic | `content/home/*.json` → `reviewed` | Launch |
| I-17 | The old site's facts (results, ranks, names, numbers, dates, phone numbers) re-read by the madrasa before launch: they are copied unchanged, and where the old site gives one fact two values both are kept and listed in the pull request | `content/home/*.json` → `reviewed` | Launch |
| I-18 | English and Arabic text for the 24 video view counts (`৬.২ কোটি ভিউ` and the rest) and the WhatsApp message of the contact form, if the madrasa wants them: the old site shows them in Bengali on all three pages, and so does this one, the view counts marked `lang="bn"` (owner, 2026-12-12) | `content/home/{en,ar}.json` → `media.videos[].views`; `content/home/data.json` → `contact.whatsapp` | Nothing (optional) |
| I-19 | Four facts the old site gives two values for, copied unchanged here, for the madrasa to correct (owner, 2026-12-12): **(1)** the national highlight says "রমজান ২০২৫ টিভি প্রতিযোগিতায় ২১ জন গ্র্যান্ড ফাইনালিস্ট!" (en "Ramadan 2025", ar "رمضان ٢٠٢٥") while every Ramadan TV card under it says 2026; **(2)** the Algeria card (2026) is filed under "১ম স্থান — আন্তর্জাতিক বিশ্বজয়ী চ্যাম্পিয়ন" but says "বাংলাদেশ বাছাইয়ে ১ম ও আন্তর্জাতিক আসরে ৫ম" ("5th Globally"); **(3)** the English About title says "A Decade of Serving the Holy Quran" while its paragraph and the Bengali and Arabic titles say 12 years; **(4)** the Bengali founder biography says "বিশ্বমঞ্চে বারবার প্রথম, দ্বিতীয় ও তৃতীয় স্থান" while no international card has a 2nd place (en and ar say "top honors") | `content/home/{bn,en,ar}.json` → `national.highlight.title`, `about.title`, `founder.bio`; `content/home/data.json` → `winners.6.rank` and `content/home/{bn,en,ar}.json` → `winners.6` | Nothing (the copied words stay until the madrasa corrects them) |
| I-20 | The documents a family brings: the home page's "ভর্তির জন্য প্রয়োজনীয় কাগজপত্র" (old site: two passport-size photos, the student's birth registration or NID photocopy, the guardian's NID photocopy) and /apply's "আবেদনের আগে যা হাতের কাছে রাখবেন" (the birth registration certificate, the guardian's mobile and WhatsApp, an email address, one photo marked optional, the previous institution's annual result) differ. Which documents, and should the two lists agree? (owner, 2026-12-13) | `content/home/{bn,en,ar}.json` → `admission.documents`; `content/pages/apply.json` → `bring` | Launch |
| I-21 | The cancellation message says "ভর্তি পরীক্ষা" twice in one sentence: "ভর্তি পরীক্ষায় অংশগ্রহণ না করায় আপনার ভর্তি পরীক্ষার নিবন্ধনটি বাতিল করা হলো।" To fix when the emails are reviewed (owner, 2026-12-13) | `content/messages.json` → `emails.absent_cancelled.body` and `whatsapp.templates.absent.text` | Phase 4 |

## Decisions to confirm (proposed in this pack, not yet confirmed by the owner)

| # | Proposal | Why | If the answer is no |
|---|---|---|---|
| D-1 | **Supabase directly** (supabase-js, SQL migrations, RLS, Supabase Auth), as in the Shafiq Hasan CPA project, **not Prisma**. Earlier in the planning chat the owner picked "PostgreSQL + Prisma"; this pack follows his later instruction to set the project up like his earlier Claude Code projects | Same skills, same setup steps, staff login and photo storage in one place, access rules enforced inside the database | Keep the tables and rules; replace `lib/supabase` data access with Prisma and move the role checks into the app. `04`, `05`, `08` need rewriting |
| D-2 | **MFA required** for all staff by default; only the super admin can switch it to optional | Children's personal data; the same rule the owner settled on in the CPA project | Set `settings.mfa_required` default to false in a new migration |
| D-3 | **Three roles:** super admin, admin, examiner (`01-PROJECT.md` → "Roles"). CSV export and deleting an application: super admin only | The brief names super admin and users; an examiner role keeps exam-day staff away from everything else | Adjust the table in `01-PROJECT.md` and the policies |
| D-6 | **Who owns the accounts** (GitHub repository, Vercel, Supabase, Cloudflare): the madrasa's own accounts, with the developer as a member | The madrasa must not lose its data if a person leaves | Record the chosen owner in `01-PROJECT.md` |
| D-7 | **Pass or fail is decided by the examiner** for each student (no automatic pass mark) | The paper form has marks and a remark but no pass mark | Add `settings.pass_marks` and compute the result |
| D-8 | **Old students (পুরাতন)** apply through the same form and can be enrolled without the entrance exam | The paper form has a separate result line for old students | Remove that path from the status rules in a new migration |
| D-9 | **A duplicate** (same name, date of birth and guardian mobile in one session) is refused | Stops double submissions | Drop the unique index in a new migration |
| D-10 | **The fee fields** of the paper form's office block (ভর্তি ফি, খোরাকী, মাসিক বেতন, আবাসন ফি) are left out of version 1 | The brief does not mention fees | Add columns and fields in a new migration |
| D-11 | **Registration number format** `MFQ-YY-NNNN` (for example `MFQ-26-0001`), restarting each calendar year | Short, readable, typed easily on a phone | Change the format in a new migration before any real application exists |
| D-12 | **Email and photo are asked of every applicant**: email required (the whole flow runs on it), photo optional | The brief sends everything by email | If families without email must be able to apply, the office enters the application for them; that needs an "add application" screen in the admin |

## Closed

| # | Item | Answer | Date |
|---|---|---|---|
| I-2 | The real list of departments (বিভাগ) and the classes (জামাত) in each, in order | From the madrasa's present online form (`docs/handoff/registration-form-2027.md`), names confirmed by the owner: নাজেরা বিভাগ, হিফজ সবকী বিভাগ, হিফজ শোনানী বিভাগ, প্রতিযোগিতা বিভাগ, কিতাব বিভাগ, ইফতা বিভাগ; only কিতাব বিভাগ has classes: ইবতেদায়ী, মিজান, নাহবেমীর, হেদায়াতুন্নাহু, কাফিয়া, শরহে বেকায়া, জালালাইন, মেশকাত, তাকমীল, আদব. Seeded by the migration of 2026-12-13; `content/departments.sample.json` holds the same list. **Difference kept on purpose:** the home page's departments section keeps the old site's words, four departments (Hifz & Nazera, Kitab, Adab, Ifta; `docs/11-HOMEPAGE.md`), while the form offers these six, with আদব as a class of কিতাব বিভাগ | 2026-12-13 |
| I-20 | The map's pin | The old site's map searched only the address ("Harirampur, Mirpur-1, Dhaka 1216"), so Google dropped the pin on the road. Corrected by the owner: `content/home/data.json` `contact.map` points at the madrasa's own Google Maps listing (Markazu Faizil Quran Al Islami Dhaka, 23.7900004, 90.3424628); a value taken from the old site, changed on purpose (`tests/content/home-source.test.ts`) | 2026-12-13 |
| I-7 | The domain of the site | `https://mfqi.org`, the main domain (owner, 2026-12-12). The admission pages and the admin are paths on it (`/apply`, `/status`, `/admin`), not subdomains; `registration.mfqi.org` is no longer the address. The address comes only from `NEXT_PUBLIC_SITE_URL` in Vercel's Production environment, which the owner sets; a preview deployment without it falls back to its own Vercel address. No code names a domain | 2026-12-12 |
| I-16 | Should `mfqi.org` itself show this site? | Yes: `https://mfqi.org` is the site's address (I-7) (owner) | 2026-12-12 |
| — | WhatsApp method | One-click `wa.me` link (owner) | 2026-12-10 |
| — | Email service | Hosting SMTP (owner) | 2026-12-10 |
| — | Photo storage | Supabase Storage (owner) | 2026-12-10 |
| — | Spam protection | Cloudflare Turnstile (owner) | 2026-12-10 |
| I-1 | Logo | Supplied through the old site: `public/images/brand/logo.jpg` (800×800, round emblem on white corners). No white version exists (`DESIGN.md` §2); `content/site.json` → `brand.logo_white` is NONE | 2026-12-11 |
| I-4 | Public email | `mfqi.dhaka@gmail.com`, from the old site; in `content/site.json` | 2026-12-11 |
| I-10 | An ayah, hadith or dua for the home page hero | Not needed, owner's decision of 2026-12-11: the home page adds nothing the old site does not have. `calligraphy.hero_ayah` removed from `content/site.json` and its schema | 2026-12-11 |
| I-14 | The existing website's content | Supplied: `docs/handoff/old-site/` (text in three languages, structure, pictures in `public/images/home/`) | 2026-12-11 |
| D-4 | Colors (version 1: emerald and gold) | Replaced by the logo's colors, `DESIGN.md` version 2 (owner, from the approved sample) | 2026-12-11 |
| D-5 | Fonts (version 1: Noto Serif Bengali, Noto Sans Bengali, Amiri) | Anek Bangla; Aref Ruqaa, Amiri and Noto Naskh Arabic for Arabic (`DESIGN.md` version 2 §4) | 2026-12-11 |
