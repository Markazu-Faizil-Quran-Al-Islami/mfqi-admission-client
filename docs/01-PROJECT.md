# 01 · Project

## Owner decisions (2026-12-11)

Recorded from `11-HOMEPAGE.md`, which holds the detail. They change what the home page is and how the whole product looks.

| # | Decision |
|---|---|
| H-1 | The Phase 1 look is rejected. The new look is `DESIGN.md` version 2, approved from the sample in `handoff/design-sample/`. |
| H-2 | The home page is no longer a short admission landing page. It is the madrasa's whole existing website (`https://mfqi.netlify.app`), every section of it, redesigned. |
| H-3 | Nothing is added: no section, sentence, number, picture or link that is not on the old site, except the items of `11-HOMEPAGE.md` §5 and §6. |
| H-4 | Nothing is dropped: every section and every item of the old site appears (`11-HOMEPAGE.md` §3 is the checklist). |
| H-5 | A "ভর্তি আবেদন" button leads to the online admission form (`/apply`). |
| H-6 | The home page is in Bengali, English and Arabic, as the old site is. Only the home page: the admission form, status page, pledges, terms, privacy, emails, PDFs and the admin stay Bengali. |
| H-7 | No arch or minaret shapes anywhere. |

## What this is

The madrasa's website and its online admission system, for **মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা** (Markazu Faizil Quran Al Islami Dhaka). The home page is the madrasa's whole website in three languages (`11-HOMEPAGE.md`); the admission system replaces the paper admission form (`handoff/admission-form.png`) and the phone calls around it.

- **Goal 1:** a family applies online, gets a registration number, and hears every next step by email and WhatsApp.
- **Goal 2:** the office runs the whole admission in one place: applications, exam dates, attendance, results, enrolment, with a record of who did what.
- **Standard:** fast on a phone, modern SaaS quality, light and dark mode, the logo's colors (`DESIGN.md` version 2). The home page in Bengali, English and Arabic; everything else in Bengali (H-6).

## The admission workflow

```text
Family                                   Office (admin)
------                                   --------------
1. Fills the form on /apply
   -> registration number on screen
   -> email: number + application PDF
                                         2. Sees the application in the list
                                         3. Selects many applicants, sets ONE exam date,
                                            time and place, sends the email to all at once
   <- email: exam date (+ WhatsApp if the office clicks "মেসেজ")
4. Comes to the exam with the printed form
                                         5a. Did not come -> marks "absent"
   <- email: registration cancelled for not attending
                                         5b. Came -> enters marks, pass or fail, remark, class
                                         6. Publishes the result
   <- email: result + personal result sheet PDF
      (passed: last date to enrol)
7. Passed: comes to the madrasa with
   the result sheet within the deadline
                                         8. Confirms enrolment (দাখেলা নং)
   <- email: enrolment confirmed
```

Status of an application: `pending` → `exam_scheduled` → `passed` / `failed` / `absent` → `admitted`, or `cancelled` at any point. The exact rules: `05-DATABASE.md` → "Status rules".

## Scope of version 1

**In:**

- Public: home, the admission form with every field of the paper form, the two pledges as required checkboxes with their own page, status check by registration number + mobile, terms and privacy pages, light and dark mode.
- Registration number by email with the filled application as a PDF the family can print.
- Admin: dashboard with charts, applications list with search, filters and multi-select, bulk exam scheduling with email, a WhatsApp button per applicant, attendance, results, publishing results with a PDF result sheet, enrolment, cancelling and restoring, notes.
- Opening and closing registration at any time; when closed, the public form shows the office's phone numbers.
- Departments and classes managed in the admin.
- Users: the super admin adds and removes users and sets roles.
- Audit log of every action, email log of every email.
- CSV export of the applications list.

**Not in version 1** (listed so nobody builds them by accident): online fee payment; the fee fields of the paper form's office block (ভর্তি ফি, খোরাকী, মাসিক বেতন, আবাসন ফি); automatic WhatsApp sending through an API (the owner chose one-click `wa.me` links); SMS; an applicant login; editing an application by the family after submission; an online entrance exam.

## Roles

| Action | সুপার অ্যাডমিন `super_admin` | অ্যাডমিন `admin` | পরীক্ষক `examiner` |
|---|---|---|---|
| See the dashboard and applications | yes | yes | yes |
| Schedule exams, send emails, WhatsApp button, notes | yes | yes | no |
| Mark absent, enter marks and result | yes | yes | yes |
| Publish results, confirm enrolment, cancel, restore | yes | yes | no |
| Open or close registration, settings, departments and classes | yes | yes | no |
| Email log | yes | yes | no |
| CSV export | yes | no | no |
| Delete an application | yes | no | no |
| Cancel an already enrolled student | yes | no | no |
| Add or remove users, change roles | yes | no | no |
| Audit log, switch the MFA rule | yes | no | no |

At least one active super admin always exists (the database refuses to remove the last one).

## Confirmed facts

| Fact | Value | Source |
|---|---|---|
| Name (Bengali) | মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা | Paper form, 2026-12-10 |
| Name (Arabic) | مركز فيض القرآن الإسلامي داكا | Paper form |
| Name (English) | Markazu Faizil Quran Al Islami Dhaka | Paper form |
| Address | ৬৭/১ হরিরামপুর, মিরপুর-১, ঢাকা-১২১৬ | Paper form |
| Phones | 01777754011, 01612222026 | Paper form |
| Existing website | https://mfqi.netlify.app | Owner, 2026-12-10 |
| Form fields, the two pledges | `content/form.json`, `content/pledges.json` | Paper form |

Everything else about the madrasa (departments, classes, session, logo, email address, the WhatsApp number) is in `10-OPEN-ITEMS.md`.

## Owner decisions (2026-12-10)

| # | Decision |
|---|---|
| D-1 | Stack: Next.js on Vercel, Supabase (database, staff login, photo storage), Cloudflare Turnstile. Set up the same way as his earlier Claude Code projects (starter pack → Next.js project → skills → Claude Code). |
| D-2 | WhatsApp: a one-click `wa.me` link that opens the office's WhatsApp with the message written. No WhatsApp API. |
| D-3 | Email: SMTP of his hosting account (Nodemailer), not a mail API. |
| D-4 | Photos: Supabase Storage. |
| D-5 | The site is fully Bengali, with a plain official Bengali font; light and dark mode; an Islamic look with calligraphy in a few places. *Changed on 2026-12-11 by H-1 and H-6: the home page is in three languages, and the look is `DESIGN.md` version 2.* |
| D-6 | The two pledges are required checkboxes before submit and have their own page, linked from the terms and privacy pages. |
| D-7 | The admin can close and reopen registration at any time; when closed, families are told to phone the office. |
| D-8 | An audit log keeps the history of whatever any admin or user does. |
| D-9 | The super admin adds and deletes users. |
| D-10 | Built with Claude Code from the terminal, following the frontend pipeline (`handoff/frontend-pipeline-pack.txt`): DESIGN.md, Impeccable, taste, web-design-guidelines, Playwright MCP. |

Decisions proposed in this pack that still need his yes or no: `10-OPEN-ITEMS.md` → "Decisions to confirm".
