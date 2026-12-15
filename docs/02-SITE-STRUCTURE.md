# 02 · Site structure

Two route groups: `(site)` is public and static; `admin` is for staff. All text comes from `content/`. The home page is in three languages (`/` Bengali, `/en` English, `/ar` Arabic, right to left); everything else is Bengali (`01-PROJECT.md` → H-6).

## Routes

| Route | Page | Notes |
|---|---|---|
| `/` | Home, Bengali: the hero, the news strip and one glimpse of each page (`plans/site-pages.md` §3) | `content/home/bn.json`, `content/home/data.json`, `content/site/bn.json` |
| `/en` | Home, English | `content/home/en.json`, `content/home/data.json`, `content/site/en.json` |
| `/ar` | Home, Arabic (`dir="rtl"`) | `content/home/ar.json`, `content/home/data.json`, `content/site/ar.json` |
| `/about`, `/en/about`, `/ar/about` | About: about with the leaders, philosophy, founder; samples: history, teachers, campus | `content/home/*`, `content/site/*` |
| `/departments` (and `/en/…`, `/ar/…`) | Departments and board results; samples: each department in detail, daily routine | as above |
| `/achievements` (and `/en/…`, `/ar/…`) | World stage, international, national, the state receptions card, year by year | as above |
| `/media` (and `/en/…`, `/ar/…`) | Press (media names, two video reports), Al Fayez Media; sample: news and notices | as above |
| `/gallery` (and `/en/…`, `/ar/…`) | The photo gallery with its lightbox; sample: albums | as above |
| `/admission` (and `/en/…`, `/ar/…`) | The admission band (documents, directions, phones, syllabus), the five admission steps, the parents' questions, a button to `/apply`; samples: calendar, residential facilities | as above; the Bengali steps from `content/pages/apply.json` |
| `/contact` (and `/en/…`, `/ar/…`) | Contact (details, map, WhatsApp form), lillah boarding and zakat; sample: office hours | as above |
| `/apply` | Admission form | `content/form.json`; opens with the five admission steps and the "what to keep ready" list (moved from the old home page), then the form; while registration is closed only the header block and the closed notice |
| `/apply/success` | After submit | Reads `?token=` in the browser; shows the registration number and the PDF button |
| `/status` | Check an application | Registration number + mobile → current status |
| `/pledges` | অঙ্গীকারনামা | `content/pledges.json`; anchors `#student`, `#guardian` |
| `/terms` | শর্তাবলী | `content/pages/legal.json`; links to `/pledges` |
| `/privacy` | গোপনীয়তা নীতি | `content/pages/legal.json`; links to `/pledges` |
| `/api/pdf/application/[token]` | Application PDF | Route handler, `private, no-store` |
| `/api/pdf/result/[token]` | Result sheet PDF | Only after the result is published |
| `/admin/login` | Staff sign-in | Email + password + Turnstile, then the authenticator code |
| `/admin` | Dashboard | Charts and numbers |
| `/admin/applications` | Applications list | Search, filters, multi-select, bulk actions |
| `/admin/applications/[id]` | One application | Everything about one applicant, all actions, history |
| `/admin/exams` | Exam day | Attendance and results for one exam date |
| `/admin/emails` | Email log | Managers only |
| `/admin/audit` | Audit log | Super admin only |
| `/admin/users` | Users | Super admin only |
| `/admin/settings` | Settings | Registration switch, session, exam defaults, departments and classes |
| `/admin/account` | My account | Name, password, authenticator |

`robots.ts` disallows `/admin` and `/api`; `sitemap.ts` lists the eight public pages (`/`, `/en`, `/ar`, `/apply`, `/status`, `/pledges`, `/terms`, `/privacy`), with `hreflang` alternates for the three home pages.

## Public layout and Home (`/`, `/en`, `/ar`)

Replaced by `11-HOMEPAGE.md` (owner's decisions of 2026-12-11): the top bar, header, menu sheet, footer and every section of the old home page, in three languages, built to `DESIGN.md` version 2. Since 2026-12-15 (`plans/site-pages.md`) those sections are spread over eight pages, each in the three languages: every page but the home page opens with a light page header (breadcrumb, the H1, one intro line); the header's eight links go to the pages and mark the current one; the language menu opens the same page in the other language. Sections marked sample (`content/site/data.json`) show the "নমুনা" mark and are not built on Production. The admission pages (`/apply`, `/apply/success`, `/status`, `/pledges`, `/terms`, `/privacy`) are Bengali and share the Bengali home page's header and footer, without the language switch.

## Admission form (`/apply`)

One page. A header block in the home page's manner: the logo, the madrasa's Arabic and Bengali names, and the form's title, "ভর্তি পরীক্ষার নিবন্ধন" followed by the session label from settings (owner, 2026-12-13). It opens with the five admission steps (a numbered sequence, `DESIGN.md` §7 → Steps) and the "what to keep ready" list, which moved here from the old home page (`11-HOMEPAGE.md` §6). Then the form: the merged form of 2026-12-13 (every field of `content/form.json` plus the parts of the madrasa's present online form listed in Part A2 of the owner's decisions; `docs/handoff/registration-form-2027.md`), with numbered sections in the order of `content/form.json`: ১ ভর্তির ধরন → ২ ভর্তিচ্ছু শিক্ষার্থীর সংক্ষিপ্ত বিবরণ → ৩ অভিভাবক ও যোগাযোগ → ৪ স্থায়ী ঠিকানা → ৫ বর্তমান ঠিকানা → ৬ পূর্বের শিক্ষা → ৭ অঙ্গীকার. The section titles and labels are `content/form.json`'s own. A progress strip at the top shows the sections and jumps to them.

Behaviour:

- Opens with the application statement from `pledges.json` (the "মাননীয় পরিচালক মহোদয়!" paragraph of the paper form).
- **Department → class:** choosing a department fills the class list (from `getPublicConfig()`). The class field is shown and required exactly when the chosen department has active classes (today only কিতাব বিভাগ); otherwise it is hidden and stored empty. The database repeats the rule (`05-DATABASE.md`).
- **Mobile numbers** (the guardian's mobile and WhatsApp; the present online form's behaviour): while typing, Bengali digits become Latin, everything but digits is dropped, a leading 88 is cut, input stops at 11 digits, and a counter beside the field shows the digits typed out of 11 in Bengali (০/১১). Messages from `content/form.json` → `messages.mobile`: empty, "০১ দিয়ে শুরু হবে", "আরও Xটি সংখ্যা বাকি", "অপারেটর কোড ভুল (০১৩–০১৯)".
- **"মোবাইল নম্বর আবার লিখুন"** follows the guardian's mobile: the same behaviour, it must equal the mobile ("দুটো নম্বর মিলছে না"), and it is checked, never stored.
- **Division → district:** from `content/locations.json`.
- **"বর্তমান ঠিকানা স্থায়ী ঠিকানার মতোই"** copies the permanent address and hides the present-address fields.
- **"মোবাইল নম্বরটিই WhatsApp নম্বর"** copies the mobile number.
- **Date of birth:** three selects (day, month in Bengali, year) rather than the browser's date picker, which is poor on cheap phones; the age appears beside it.
- **Photo:** optional; chosen from the gallery or camera, resized in the browser, previewed, removable.
- **Digits:** Bengali digits typed into number fields are accepted.
- **Placeholders** (owner, 2026-12-13): every text field shows a sample value in the empty field (`content/form.json` → `placeholder`, for example "যেমন: মুহাম্মাদ আব্দুল্লাহ"; the mobile fields "01XXXXXXXXX"). A placeholder is never the label: labels, hints and errors stay. It is `--text-muted` (6.65:1 on the field in light mode, 7.36:1 in dark; typed text 15.07:1 and 12.95:1). A field showing only its placeholder is empty: it fails "required", is sent empty and is not kept in the draft. The selects and the date of birth have none.
- **Pledges:** two required checkboxes with the consent sentences of `pledges.json`; each has a link "অঙ্গীকারনামা পড়ুন" opening `/pledges#student` or `#guardian` in a dialog (and as a normal link without JavaScript).
- **Validation:** one Zod schema in the browser (on blur and on submit) and on the server. An empty required field says "এই ঘরটি পূরণ করুন". On an error: a summary at the top with links to each wrong field, focus moves to the first one.
- **Submit:** button shows a spinner and "জমা হচ্ছে…"; double submit is blocked. Draft values are kept in `sessionStorage` (not the photo) so a refresh does not lose the form; cleared on success.
- **Closed** (owner, 2026-12-13): the page shows only the header block (logo, Arabic and Bengali names, the form's title) and one notice card, centred: the title "অনলাইন ভর্তি পরীক্ষার নিবন্ধন আপাতত বন্ধ রয়েছে" (`content/form.json` → `closed.title`), the text `settings.closed_message` (default and content fallback: "যেকোনো প্রয়োজনে মাদরাসার নিচের নম্বরে যোগাযোগ করুন।") then the numbers by department (owner, 2026-12-13): the rows of the home page's "বিভাগভিত্তিক যোগাযোগ" card, read from the same place (`content/home/bn.json` → `admission.phones.rows` for the names and numbers, `content/home/data.json` → `admission.phones` for the call links), so the two never differ. Each department is a small block, its name on top and its numbers under it as tap-to-call links (at least 44px tall); from 761px the blocks sit side by side, all numbers on one line; on phones one under the other, each department's numbers on one line; everything centred. `settings.contact_phones` is not used here (it stays for the other messages). No status pill, intro sentence, steps, "keep ready" list or application statement: the closed wording appears once. A form opened before closing gets the same notice, with the same title and text, when the server answers "closed" on submit.
- **Duplicate:** the same student name + date of birth + guardian mobile in the same session is refused with a message to phone the office.

After submit → `/apply/success?token=…`: the registration number in large Latin type with a copy button, "আবেদনপত্র ডাউনলোড করুন" (PDF), and the next steps. The token (not the registration number) is in the URL so the page cannot be guessed. The download button and the sentence about the copy sent by email are shown from Phase 4 (email and PDF); until Phase 7 (`/status`) so is the "আবেদনের অবস্থা দেখুন" link (owner, 2026-12-13).

## Status (`/status`)

Form: registration number + the mobile or WhatsApp number given in the application + Turnstile. Result: a timeline (আবেদন গৃহীত → পরীক্ষার তারিখ → ভর্তি পরীক্ষা → ফলাফল → ভর্তি) with the current step, the exam date and place, the result only after it is published (marks, class, last date to enrol), and the PDF buttons. A wrong pair gets one message that does not say which part was wrong.

## Admin layout

- **Sidebar** (dark band, 264px; a sheet on small screens): ড্যাশবোর্ড, আবেদনসমূহ (with the pending count), পরীক্ষা ও ফলাফল, ইমেইল লগ, কার্যক্রমের ইতিহাস, ব্যবহারকারী, সেটিংস. Items a role cannot use are not shown. Under আবেদনসমূহ, one link per active department with its count, opening the list filtered to that department (owner, 2026-12-13).
- **The owner's layout reference** (2026-12-13): his own WordPress plugin from another organisation was shown as a reference for the admin's layout only. Its code is not part of this project and nothing is copied from it; `DESIGN.md`'s look, the Bengali text and this project's rules stay. Not taken from it: payments, coupons, billing, IP addresses, birthdays, referral sources.
- **Top bar:** page title, the registration switch state as a badge (খোলা / বন্ধ), theme switch, the user menu (name, role, আমার অ্যাকাউন্ট, লগআউট).

## Dashboard (`/admin`)

Session filter at the top (current session by default).

**First row of cards** (owner, 2026-12-13): one for the total and one per active department, each with a line icon, the count, the name and a "তালিকা দেখুন" link to the list filtered to it. Then a per-department breakdown as bars with percentages, and a status overview: each status with a colored dot, its count and its percentage (the color never alone: the label and number are always there). The stat tiles, charts and lists below stay, followed by a "সাম্প্রতিক আবেদন" table (the latest applications).

**Stat tiles:** মোট আবেদন · এ সপ্তাহে আবেদন (with the difference from last week) · গত সপ্তাহে আবেদন · অপেক্ষমাণ · পরীক্ষা নেওয়া হয়েছে (ইন্টারভিউ) · উত্তীর্ণ · অনুত্তীর্ণ · অনুপস্থিত · ভর্তি সম্পন্ন.

**Charts** (rules in `DESIGN.md` §10; each has a table view):

| Chart | Shows | Form |
|---|---|---|
| সাপ্তাহিক আবেদন | Applications per week (Saturday to Friday, Asia/Dhaka) for the whole history, last 12 weeks by default with "সব দেখুন" | Bars over time |
| বিভাগভিত্তিক ভর্তি পরীক্ষা | Per department: exam taken, passed, failed, absent | Grouped bars |
| আবেদনের বর্তমান অবস্থা | Count in each status | One horizontal stacked bar + legend |
| কোন বিভাগ (অঞ্চল) থেকে কতজন | Applicants per home division (permanent address) | Horizontal bars, sorted |
| ভর্তির ধাপ | Applied → scheduled → examined → passed → admitted | Funnel as horizontal bars |

**Lists:** আজকের পরীক্ষা (today's exam, with a link to the exam-day screen) and সাম্প্রতিক কার্যক্রম (the last 10 audit rows; super admin only).

"Exam taken" = status passed or failed, plus admitted or cancelled rows that have marks.

## Applications list (`/admin/applications`)

- **Tabs by status** with counts: সব, অপেক্ষমাণ, তারিখ নির্ধারিত, উত্তীর্ণ, অনুত্তীর্ণ, অনুপস্থিত, ভর্তি সম্পন্ন, বাতিল.
- **Search** (registration number, student name, guardian mobile, email) and **filters**: department, class, new/old, residential/non-residential, applied from–to, exam date, result published or not. Filters live in the URL.
- **Columns:** checkbox, নিবন্ধন নং, ছাত্রের নাম (photo thumbnail), বিভাগ ও জামাত, মোবাইল, আবেদনের তারিখ, পরীক্ষার তারিখ, অবস্থা, and the row actions **ইমেইল** and **মেসেজ** (WhatsApp) plus a details link.
- **Multi-select:** a checkbox per row, "select all on this page", and "select all N matching the filter". A sticky bar shows the count and the bulk actions:
  1. **পরীক্ষার তারিখ দিয়ে ইমেইল পাঠান** — dialog: date, time, place (defaults from settings), optional note, a preview of the email, the number of recipients. Applies to pending and scheduled rows; others are listed as skipped. Sends in batches of 10 with a progress bar and ends with a summary (sent, failed, skipped) and a "retry the failed ones" button.
  2. **অনুপস্থিত চিহ্নিত করুন** — for scheduled rows; sends the cancellation email.
  3. **ফলাফল প্রকাশ করুন** — for rows with a saved result; sends the result email with the PDF.
  4. **CSV এক্সপোর্ট** — super admin; the selected rows or the whole filter.
- **মেসেজ button:** opens `https://wa.me/88<number>?text=…` in a new tab with the template that fits the row's status (`content/messages.json`); a small menu offers the other templates. The click is recorded in the audit log.
- Pagination 25 / 50 / 100. On phones each row is a card.

## One application (`/admin/applications/[id]`)

- Shown as a student profile (owner, 2026-12-13): a "তালিকায় ফিরুন" link; a profile card on top (the photo, or the initials when there is none; name; registration number; chips for department, class, new/old and residency; the status badge); under it, titled groups of label and value pairs in a grid, in the form's sections; a side panel that stays in view with the next action by status and the office note; the PDF and message buttons; the history timeline. Status changes stay as "next action" buttons under the database's status rules, never a free status select.
- Header: name, registration number, status badge, photo.
- **Next action** panel, by status: pending → পরীক্ষার তারিখ দিন; scheduled → উপস্থিত: ফলাফল দিন / অনুপস্থিত; passed or failed (unpublished) → ফলাফল প্রকাশ করুন; passed → ভর্তি সম্পন্ন করুন (দাখেলা নং, রশিদ নং); cancelled or absent → পুনর্বহাল করুন. Also: বাতিল করুন (with a reason), মুছে ফেলুন (super admin, confirm by typing the registration number).
- All the form's data in the form's sections; the office block (marks, remark, class, দাখেলা নং, রশিদ নং).
- অফিস নোট (staff only).
- Buttons: আবেদনপত্র PDF, ফলাফল পত্র PDF, ইমেইল আবার পাঠান (choose which), WhatsApp মেসেজ (choose the template).
- **ইতিহাস:** this application's audit rows and emails in one timeline (who, what, when).

## Exam day (`/admin/exams`)

Pick an exam date → the applicants scheduled for it, in a compact table built for fast entry: উপস্থিত / অনুপস্থিত, প্রাপ্ত নম্বর, পূর্ণমান (default from settings), উত্তীর্ণ / অনুত্তীর্ণ, নির্ধারিত জামাত (default: the class applied for), ভর্তির শেষ তারিখ (default: today + the days in settings), মন্তব্য. Each row saves on its own with a spinner and a saved mark. Managers also get "এই তারিখের সব ফলাফল প্রকাশ করুন" and "যারা আসেনি সবাইকে অনুপস্থিত চিহ্নিত করুন". An examiner sees this screen and the read-only application pages only.

## Other admin screens

- **Email log:** date, recipient, type, status (পাঠানো হয়েছে / ব্যর্থ / পাঠানো হয়নি), error, who sent it, link to the application; filter by type and status; "আবার পাঠান" on a failed row.
- **Audit log:** date, person, action in Bengali, the application (if any), details; filter by person, action and date. Read-only, no delete anywhere.
- **Users:** list with role and state; ব্যবহারকারী যোগ করুন (name, email, role → invitation email); change role; নিষ্ক্রিয় করুন / সক্রিয় করুন; মুছে ফেলুন (confirm). A user cannot change their own role or remove themself.
- **Settings:** the big registration switch with its closed message and phone numbers; session label; exam defaults (place, time, total marks, days to enrol); departments and classes (add, rename, order, hide; a department or class with applications cannot be deleted, only hidden); the MFA rule (super admin).
- **My account:** change name and password, set up or replace the authenticator.

## States every screen needs

Loading (skeleton of the same shape), empty (one line + one action), error (what happened + what to do), no permission, and for actions: pending (spinner), success (toast), failure (toast with the reason).
