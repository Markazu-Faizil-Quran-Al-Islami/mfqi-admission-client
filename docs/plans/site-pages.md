# Plan: the multi-page site (branch `site/pages`)

Owner's task of 2026-12-15. Status: **approved by the owner on 2026-12-15**, with the answers in
section 12 (default 3 changed: "what to keep ready" is not on the Admission page).

Today the public site is one home page in three languages: 16 sections, measured on 2026-12-15 at
**46,400px on a phone (about 63 screens)** and **21,500px at 1366 (about 28 laptop screens)**.
Achievements (8,250px) and Media (8,650px) alone are a third of the phone page.

The new site: eight pages in three languages (24 addresses), a short home page, and the existing
sections moved as they are (same components, spacing and scroll entrance). New are only the page
headers, the home page's glimpses and the new sections.

---

## 1. The addresses (24 pages)

| Page | Bengali | English | Arabic |
|---|---|---|---|
| Home | `/` | `/en` | `/ar` |
| About | `/about` | `/en/about` | `/ar/about` |
| Departments and results | `/departments` | `/en/departments` | `/ar/departments` |
| Achievements | `/achievements` | `/en/achievements` | `/ar/achievements` |
| Media | `/media` | `/en/media` | `/ar/media` |
| Gallery | `/gallery` | `/en/gallery` | `/ar/gallery` |
| Admission | `/admission` | `/en/admission` | `/ar/admission` |
| Contact | `/contact` | `/en/contact` | `/ar/contact` |

`/apply`, `/apply/success`, `/status`, `/pledges`, `/terms`, `/privacy` stay as they are (Bengali).
Routes: `src/app/(site)/<page>/page.tsx`, `src/app/(en)/en/<page>/page.tsx`,
`src/app/(ar)/ar/<page>/page.tsx`, each three lines calling one shared page component with its
language (as the home page does now). The Arabic fonts keep loading on `/ar/*` only, through the
existing `(ar)` layout. Every page is static (`ensureStatic` stays).

## 2. Each page, its sections in order

E = existing section, moved unchanged. N = new section. R = new section built from facts already
in content, so it is real and shown everywhere. S = new section with sample wording (section 5).

| Page | Sections |
|---|---|
| **Home** | E Hero · E NewsStrip · glimpses: About, Departments, Achievements, Media, Gallery, Admission, Contact (section 3) |
| **About** | page header · E About (with the leaders block) · E Philosophy · E Founder (with the sermons) · S History and journey · S Teachers · S Campus and facilities |
| **Departments** | page header · E Departments · E BoardResults · S Each department in detail · S Daily routine |
| **Achievements** | page header · E WorldStage · E International · E National · E the state receptions card (taken out of Press, same card) · R Year by year |
| **Media** | page header · E Press (media names and the two video reports, without the receptions card) · E Media (playlists, tabs, videos, social cards) · S News and notices |
| **Gallery** | page header · E Gallery (with the lightbox) · S Albums |
| **Admission** | page header · E Admission (dark band: documents, directions, department contact, syllabus) · R The five admission steps (`content/pages/apply.json`) · E FAQ · S Admission calendar · S Residential facilities · one clear "ভর্তি আবেদন" button to `/apply` |
| **Contact** | page header · E Contact (details, map, form) · E Support box · S Office hours |

Two existing sections are split, as the page map requires; each half keeps its markup:
**Press** gives its receptions card to Achievements; **SupportFaq** gives the FAQ to Admission and the
support box to Contact. The Founder keeps its sermons. Every section of today's home page is on
exactly one page; nothing is dropped.

**The page header** (new, the same on every page but the home page): a band on `--bg-surface`, with a
line above and below as the other surface bands have. In it, centered: a breadcrumb "হোম / পরিচিতি"
(both words are the menu's own), the H1 (the page's menu label, e.g. "পরিচিতি"), and one intro line
(new words). It has no section label, as DESIGN.md §4 keeps labels for the old site's own text. It is
not the dark band, which DESIGN.md §8 keeps for the hero, the admission band and the footer. About
220px on a phone, 200px at 1366.

## 3. The home page: the glimpses

Each glimpse uses the **existing label and title** of the section it points to, a short excerpt
built with the existing components, and one outline button to the page. The button labels are the
only new words.

| Glimpse | What it shows (all existing content) | Button (new) |
|---|---|---|
| About (`#about`) | The about banner picture beside the first paragraph (`aboutP1`) | আরও জানুন |
| Departments (`#departments`) | The four departments as compact cards: icon and title, without text or phones | সব বিভাগ ও ফলাফল দেখুন |
| Achievements (`#achievements`) | Three winners: the first three international first-place cards (Malaysia 2026, Kuwait 2024, Turkey 2024), with their video picture | সব অর্জন দেখুন |
| Media (`#media`) | Three videos: the first three of the "all" tab | সব ভিডিও দেখুন |
| Gallery (`#gallery`) | Six pictures, the first six, each a link to `/gallery` (no lightbox on the home page) | সব ছবি দেখুন |
| Admission (`#admission`), on the dark band | The label, title and text (`admEyebrow`, `admTitle`, `admDesc`), the titles of the five steps, the "ভর্তি আবেদন" button (the one primary button) | ভর্তির বিস্তারিত |
| Contact (`#contact`) | The three info items: address, phones, email (no map, no form) | যোগাযোগের সব তথ্য |

**Length:** hero 1,185 + news 357 + seven glimpses (about 5,750) + header and footer (about 1,150)
= **about 8,500px on a phone (about 11 screens, 18% of today)**. At 1366 it is about 4,600px
(about 6 laptop screens, 21% of today). I'll measure it once built.

**Faster:** the home page keeps only the header, the news-strip pause and the theme switch as
JavaScript. The filters, tabs, lightbox and contact form move to the pages that hold them, and the
home page loads about 12 video pictures and 6 photos instead of 103 pictures. The map frame leaves it.

## 4. Sketches

### Home, phone (375)
```
┌───────────────────────────┐
│ ☰  (logo) মারকাযু…  [ভর্তি আবেদন] │  header
├───────────────────────────┤
│ ██ HERO (dark band) ██████ │  as today: name, line, 3 buttons,
│ ██ logo, two cards ███████ │  logo with the two floating cards
├───────────────────────────┤
│ সর্বশেষ ‹ news strip › ⏸   │
├───────────────────────────┤
│   ▬ আমাদের পরিচিতি          │  label (old)
│   কুরআনের খেদমতে এক যুগ      │  title (old)
│   [ about banner picture ] │
│   first paragraph …        │
│      ( আরও জানুন )          │  outline button
├───────────────────────────┤  surface band
│   ▬ বিভাগ · title          │
│   [icon] হিফজ ও নাজেরা      │
│   [icon] কিতাব বিভাগ        │  4 compact cards
│   [icon] আদব · [icon] ইফতা  │
│   ( সব বিভাগ ও ফলাফল দেখুন ) │
├───────────────────────────┤
│   ▬ আন্তর্জাতিক অর্জনসমূহ    │
│   [video pic] 1ম · name …   │  3 winner cards,
│   [video pic] …            │  stacked
│   [video pic] …            │
│   ( সব অর্জন দেখুন )         │
├───────────────────────────┤
│   ▬ মিডিয়া · 3 video cards  │
│   ( সব ভিডিও দেখুন )         │
├───────────────────────────┤
│   ▬ গ্যালারি                 │
│   [pic][pic]               │  6 pictures, 2 per row
│   [pic][pic]  [pic][pic]   │
│   ( সব ছবি দেখুন )           │
├───────────────────────────┤
│ ██ ADMISSION (dark band) ██ │  label, title, text,
│ ██ 1 অনলাইনে আবেদন … 5 ভর্তি │  the five step titles
│ ██ [ভর্তি আবেদন] (ভর্তির বিস্তারিত) │
├───────────────────────────┤
│   ▬ যোগাযোগ                │
│   📍 address · ☎ phones · ✉ │  3 info items (line icons)
│   ( যোগাযোগের সব তথ্য )     │
├───────────────────────────┤
│ ██ FOOTER as today ███████ │
└───────────────────────────┘
```

### Home, desktop (1366)
```
┌──────────────────────────────────────────────────────────────┐
│ (logo) name   হোম পরিচিতি বিভাগ… যোগাযোগ  [ভর্তি আবেদন] ☾ 🌐 │
├──────────────────────────────────────────────────────────────┤
│ ███ HERO as today: text and 3 buttons │ logo, rings, 2 cards ███│
├──────────────────────────────────────────────────────────────┤
│ সর্বশেষ ‹ news strip ›                                     ⏸ │
├──────────────────────────────────────────────────────────────┤
│         ▬ আমাদের পরিচিতি / কুরআনের খেদমতে এক যুগ               │
│   [ about banner picture ]  │  first paragraph …               │
│                             │  ( আরও জানুন )                   │
├──────────────────────────────────────────────────────────────┤
│         ▬ বিভাগ / title                                       │
│   [হিফজ ও নাজেরা] [কিতাব] [আদব] [ইফতা]     4 across            │
│                 ( সব বিভাগ ও ফলাফল দেখুন )                     │
├──────────────────────────────────────────────────────────────┤
│   [winner card] [winner card] [winner card]   3 across        │
│                    ( সব অর্জন দেখুন )                          │
├──────────────────────────────────────────────────────────────┤
│   [video] [video] [video]                     3 across        │
├──────────────────────────────────────────────────────────────┤
│   [pic][pic][pic][pic][pic][pic]   6 across (or 3 × 2)       │
├──────────────────────────────────────────────────────────────┤
│ ███ ADMISSION band: text and steps │ [ভর্তি আবেদন] (ভর্তির বিস্তারিত) ███│
├──────────────────────────────────────────────────────────────┤
│   📍 address      ☎ phones      ✉ email      ( যোগাযোগের সব তথ্য ) │
├──────────────────────────────────────────────────────────────┤
│ ███ FOOTER ████████████████████████████████████████████████ │
└──────────────────────────────────────────────────────────────┘
```

### About, phone and desktop
```
phone (375)                         desktop (1366)
┌──────────────────────┐            ┌────────────────────────────────────────┐
│ header               │            │ header ("পরিচিতি" marked as current)    │
├──────────────────────┤            ├────────────────────────────────────────┤
│   হোম / পরিচিতি        │  page      │        হোম / পরিচিতি                     │
│   পরিচিতি  (H1)        │  header    │        পরিচিতি (H1)                      │
│   intro line         │            │        intro line                       │
├──────────────────────┤            ├────────────────────────────────────────┤
│ E About: banner,     │            │ E About as today (banner, 4 cards,      │
│   4 cards, text,     │            │   text, mission and vision, leaders)    │
│   mission, leaders   │            ├────────────────────────────────────────┤
├──────────────────────┤            │ E Philosophy (5 flip cards)             │
│ E Philosophy         │            ├────────────────────────────────────────┤
├──────────────────────┤            │ E Founder (photo │ book, bio, quote),   │
│ E Founder + sermons  │            │   then 4 sermon cards                   │
├──────────────────────┤            ├────────────────────────────────────────┤
│ S History [নমুনা]     │            │ S History [নমুনা]: a vertical timeline,  │
│   timeline rows      │            │   4 rows                                │
├──────────────────────┤            ├────────────────────────────────────────┤
│ S Teachers [নমুনা]    │            │ S Teachers [নমুনা]: 4 cards across       │
│   cards, stacked     │            │   (initial tile, no photo)              │
├──────────────────────┤            ├────────────────────────────────────────┤
│ S Campus [নমুনা]      │            │ S Campus [নমুনা]: 4 cards across          │
├──────────────────────┤            ├────────────────────────────────────────┤
│ footer               │            │ footer                                  │
└──────────────────────┘            └────────────────────────────────────────┘
```

### Admission, phone and desktop
```
phone (375)                         desktop (1366)
┌──────────────────────┐            ┌────────────────────────────────────────┐
│ page header: ভর্তি     │            │ page header: হোম / ভর্তি · ভর্তি · intro  │
├──────────────────────┤            ├────────────────────────────────────────┤
│ ██ E Admission band ██ │            │ ██ E Admission band as today: header,   ██│
│ ██ documents,       ██ │            │ ██ documents and directions │ phone card ██│
│ ██ directions,      ██ │            │ ██ syllabus (12 classes)                ██│
│ ██ phone card,      ██ │            ├────────────────────────────────────────┤
│ ██ syllabus         ██ │            │ R the five steps: 1 → 2 → 3 → 4 → 5      │
├──────────────────────┤            │   (numbered row, wraps to 2 rows)       │
│ R five steps,        │            ├────────────────────────────────────────┤
│   numbered list      │            │ S Admission calendar [নমুনা]              │
├──────────────────────┤            ├────────────────────────────────────────┤
│ S Calendar [নমুনা]    │            │ S Residential facilities [নমুনা]          │
├──────────────────────┤            ├────────────────────────────────────────┤
│ S Residential [নমুনা] │            │ E FAQ (6 questions)                      │
├──────────────────────┤            ├────────────────────────────────────────┤
│ E FAQ                │            │      [ ভর্তি আবেদন ]  (clear, primary)    │
├──────────────────────┤            ├────────────────────────────────────────┤
│ [ ভর্তি আবেদন ]        │            │ footer                                  │
├──────────────────────┤            └────────────────────────────────────────┘
│ footer               │
└──────────────────────┘
```

## 5. The new sections

Every **S** section: sample wording that says only what will stand there, with slots in square
brackets. No name, number, date or fact is invented. It carries a visible mark: the chip "নমুনা"
(English "Sample", Arabic "نموذج") with an icon, the line "মাদরাসার কাছ থেকে আসল তথ্য পেলে এই অংশ
পূরণ হবে।", and a dashed outline around its content. It shows locally and on Vercel Preview, and is
not rendered at all on Production (section 6). No photographs: DESIGN.md allows only the madrasa's
own pictures from the old site, so sample cards use a plain tile with a line icon.

| # | Page | Heading (Bengali) | Sample wording (Bengali) | Kind |
|---|---|---|---|---|
| A1 | About | ইতিহাস ও পথচলা | Intro: "মাদরাসার প্রতিষ্ঠা থেকে আজ পর্যন্ত গুরুত্বপূর্ণ ধাপগুলো এখানে সাল অনুযায়ী থাকবে।" Four timeline rows: "[সাল]" · "[এই বছরের ঘটনা, যেমন নতুন বিভাগ বা নতুন ভবন]" | S |
| A2 | About | শিক্ষকমণ্ডলী | Intro: "মাদরাসার শিক্ষকদের নাম, দায়িত্ব ও যোগ্যতা এখানে থাকবে।" Four cards: "[শিক্ষকের নাম]" · "[পদবি ও বিভাগ]" · "[শিক্ষাগত যোগ্যতা, এক লাইনে]" | S |
| A3 | About | ক্যাম্পাস ও সুযোগ-সুবিধা | Intro: "মাদরাসার ভবন ও সুযোগ-সুবিধার বিবরণ এখানে থাকবে।" Four cards: "[সুবিধার নাম]" · "[দু-এক লাইনে বিবরণ]" | S |
| D1 | Departments | বিভাগের বিস্তারিত | Intro: "প্রতিটি বিভাগের পাঠ্যক্রম, মেয়াদ ও ভর্তির যোগ্যতা এখানে থাকবে।" One panel per department, with **the department's real name** (from content) and the rows "পাঠ্যক্রম: [বিষয়গুলো]" · "মেয়াদ: [কত বছর]" · "ভর্তির যোগ্যতা: [বয়স বা পূর্বযোগ্যতা]" · "জামাত: [জামাতগুলোর নাম]" | S |
| D2 | Departments | দৈনন্দিন রুটিন | Intro: "একজন ছাত্রের সাধারণ দিনের সময়সূচি এখানে থাকবে।" A table of five rows: "[সময়]" · "[কাজের নাম]" | S |
| C1 | Achievements | বছরে বছরে সাফল্য | Built from the 21 winner cards: grouped by the year in each competition line (২০২৬, ২০২৫, ২০২৪, ২০২৩, ২০২২, ২০২০, ২০১৯), each row the rank chip, the name and the competition. The one card without a year (the NTV competition) goes under "সাল উল্লেখ নেই". New words: the heading, one intro line ("আন্তর্জাতিক ও জাতীয় সব অর্জন, সাল অনুযায়ী।") and "সাল উল্লেখ নেই" | R |
| M1 | Media | সংবাদ ও নোটিশ | Intro: "মাদরাসার সংবাদ, নোটিশ ও ঘোষণা তারিখসহ এখানে থাকবে।" Three rows: "[তারিখ]" · "[নোটিশের শিরোনাম]" · "[এক-দুই লাইনের বিবরণ]" | S |
| G1 | Gallery | অ্যালবাম | Intro: "অনুষ্ঠান অনুযায়ী ছবির অ্যালবাম এখানে থাকবে।" Three tiles without pictures: "[অ্যালবামের নাম]" · "[অনুষ্ঠানের তারিখ]" · "[ছবির সংখ্যা]" | S |
| Ad1 | Admission | ভর্তির ধাপসমূহ | The five steps of `content/pages/apply.json`, as written. English and Arabic are new translations (unreviewed; not facts) | R |
| Ad3 | Admission | ভর্তি ক্যালেন্ডার | Intro: "এ বছরের ভর্তির গুরুত্বপূর্ণ তারিখগুলো এখানে থাকবে।" Rows: "নিবন্ধন শুরু: [তারিখ]" · "নিবন্ধনের শেষ দিন: [তারিখ]" · "ভর্তি পরীক্ষা: [তারিখ]" · "ফলাফল প্রকাশ: [তারিখ]" · "ক্লাস শুরু: [তারিখ]" | S |
| Ad4 | Admission | আবাসিক সুবিধা | Intro: "আবাসিক ছাত্রদের থাকা, খাওয়া ও দেখাশোনার ব্যবস্থা এখানে থাকবে।" Three cards: "[থাকার ব্যবস্থা]" · "[খাবারের ব্যবস্থা]" · "[তত্ত্বাবধান]", each "[দু-এক লাইনে বিবরণ]" | S |
| Ct1 | Contact | অফিস সময় | Intro: "মাদরাসার অফিস কখন খোলা থাকে, তা এখানে থাকবে।" Rows: "খোলা: [দিনগুলো]" · "সময়: [শুরু] থেকে [শেষ]" · "বন্ধ: [ছুটির দিন]" | S |

Considered and left out: "at a glance" figures (13 international, 8 national…). They count only the
cards shown, which may not be all of the madrasa's achievements, so they could mislead. "How to get
here" is already the admission section's directions.

For every S section, `docs/10-OPEN-ITEMS.md` gets an item naming exactly what the madrasa must supply
(for example A2: each teacher's name, post and department, one line of qualification, and whether
photographs may be shown).

## 6. The production gate for S sections

Production runs with `CONTENT_MODE=preview`, so the gate cannot use `CONTENT_MODE`. It uses the
variable Vercel sets on every build, `VERCEL_ENV`: `production` on Production, `preview` on Preview,
and unset on this computer and in CI.

- `content/site/data.json` holds each new section's state, `"sample"` or `"ready"`. Its words live in
  `content/site/{bn,en,ar}.json`.
- One server-only helper, `showSection(id)`: true when the section is `"ready"`, or when
  `VERCEL_ENV !== "production"`. Every page is static, so this is decided **at build time**. On
  Production's build an S section returns nothing: it is not in the HTML, the JavaScript or the
  page's length. Locally, in CI and on Preview it shows with its mark.
- A section becomes `"ready"` only when the madrasa's facts are in its content. Tests make sure:
  - a `"ready"` section contains no `[…]` slot and no sample mark;
  - with `VERCEL_ENV=production` every sample section renders nothing;
  - every S section has its item in `docs/10-OPEN-ITEMS.md`.

  `npm run content:check` lists the sections still in sample, beside the TODO list.
- R sections are real from the start and shown everywhere.
- CI and Lighthouse measure the pages **with** the samples (the longer version), so Production is
  never heavier than what was measured.
- **"Promote to Production"** (checked in Vercel's documentation on 2026-12-15):
  - **A Preview deployment promoted to Production is built again**, "through a complete rebuild",
    with Production's variables: "If you have different Environment Variables set for preview and
    production deployments then the variables used will change from preview to those you have
    linked to the production environment", and "You cannot use your preview environment variables
    in a production deployment" (vercel.com/docs/deployments/promoting-a-deployment). So the gate
    holds.
  - **Instant Rollback, or promoting an earlier Production deployment,** reuses that build as it
    is: "assigning your domains to an existing deployment, rather than doing a complete rebuild"
    (same page; vercel.com/docs/instant-rollback). That build was made for Production, so it never
    held samples.
  - **What the docs do not say:** that `VERCEL_ENV` is `production` during the rebuild of a
    promotion. It is implied, not written.
  - **So:** Production is built from `main` (as now). After any promotion, open one page with a
    sample section on Production and check that the "নমুনা" mark is not there (`docs/08-SETUP.md`,
    Step 20).

## 7. Links, languages, old addresses

- **Header:** the eight links go to the eight pages in the page's language (`/about`, `/en/about`…).
  The current page is marked: `aria-current="page"`, in the primary color and underlined, as the old
  in-page highlight looked. The CSS-only "current section" highlight is no longer needed, because
  the links are not in-page any more, and goes away.
- **Hero buttons:** "বিশ্বজয়ী অর্জন দেখুন" → `/achievements`, "তেলাওয়াত ভিডিও" → `/media`,
  "ভর্তি সিলেবাস" → `/admission#syllabus`.
- **Footer quick links:** `/about`, `/achievements`, `/departments`, `/media`, `/admission`.
- **World stage flags:** to `#achievements` on the Achievements page itself.
- **The language menu** opens the same page in the other language (`/ar/media` ↔ `/media`).
- **Bengali-only pages** (`/apply`, `/status`…) link their header to the Bengali pages; still no
  language menu there.
- **Old addresses with a `#` part:** the browser never sends the part after `#` to the server, so no
  server redirect can catch it. The choice that needs no script: **each old id stays on the home page,
  on the glimpse of the page that now holds that section.** Every old link lands on the right
  glimpse, one tap from the page.

  | Old link | Lands on the glimpse of |
  |---|---|
  | `/#home` | the hero |
  | `/#about`, `/#founder` | About |
  | `/#departments`, `/#board-results` | Departments |
  | `/#achievements`, `/#national` | Achievements |
  | `/#press`, `/#media` | Media |
  | `/#gallery` | Gallery |
  | `/#admission`, `/#support-faq` | Admission |
  | `/#contact` | Contact |

  The sections also keep their ids on their new pages (`/about#founder`). *Other option:* a
  three-line inline script on the home pages that forwards `/#founder` to `/about#founder` at once
  (about 0.3 KiB). It is easy to add later if you prefer.

## 8. Search, share, sitemap

- Each page: its own title ("পরিচিতি | মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা (MFQI)", the same form in
  English and Arabic, with "(MFQI)" after the name as decided on 2026-12-13), its own description
  (new words), a canonical address, hreflang to its two other languages plus `x-default` (Bengali),
  and the share tags with the share picture.
- The structured data stays on the three home pages only.
- `sitemap.ts` lists the 24 pages, each with its language alternates, plus `/apply`, `/pledges`,
  `/terms`, `/privacy`. `npm run check:seo` and `check:share` check every new page.

## 9. Nothing of the old site is lost

- `tests/content/home-source.test.ts` stays: it proves the content files hold every old-site string.
- **New: `npm run check:old-site`**, run in CI after the build, as `check:seo` is. For each language
  it reads the built HTML of that language's eight pages and checks that every old-site string (the
  same list, emoji and tags removed) appears on one of them. Strings that only exist in a script's
  behaviour (the contact form's WhatsApp message, the "sent" note, the syllabus's "hide" word) are
  listed by name with that reason, and are checked in the page's JavaScript instead.
- `home-counts.test.ts` stays. The counts of docs/11 §3 are checked on the pages that now hold each
  section, in the browser at the end.

## 10. Speed

- **JavaScript:** every one of the 24 pages gets the 150 KiB budget in `scripts/js-budget.ts`, and
  docs/00 is updated. The home page loses its heaviest client parts. The heaviest new page is
  Achievements (the filters); it carries less than today's home page, which is at 148.5 KiB.
- **Lighthouse CI list** (to keep CI reasonable): today 8 addresses × 3 runs, and the whole CI job
  takes about 5.5 minutes. I'd add the **7 Bengali pages** (`/about` … `/contact`), 15 addresses in
  all, adding about 3 minutes. `/en` and `/ar` (home) stay in the list. The English and Arabic
  versions of the seven pages use the same components and scripts, so CI does not measure them; I
  measure all 24 here at the end (one run each, with `perf:js`) and put the numbers in the report.

## 11. Order of building, and the checks after each page

Order: **home, about, departments, achievements, media, gallery, admission, contact**, each in three
languages. The shared parts come with the first page: page header, sample mark, the gate, the
header's page links and current-page mark, the language menu by page, and the content files.

**After each page:**
1. `npm run lint`, `npm run typecheck`, `npm run test`.
2. `npm run build`: every page static.
3. Lighthouse once for that page's three addresses, then `npm run perf:js`.
4. Screenshots at 375 and 1366 (light) of the Bengali page, to look at before the next page.

Decisions that come up go into `docs/review/DECISIONS.md` (the choice that follows the documents and
is easiest to undo).

**At the end:** axe and Playwright at 375 and 1366, light and dark, on all 24 pages (no overflow, no
clipped Bengali, header links and current mark, language menu, old `#` links); `check:old-site`,
`check:seo`, `check:share`; Lighthouse on all 24 here. Then: docs (02, 00, 10, 11, 08), STRINGS
with every new string in three languages, REPORT; push; one draft pull request (base
`phase-7/results`); CI once; stop everything.

**Tests that change:** `reveal.spec.ts` (the scroll entrance) runs on a page that still has the
sections. Any test that opens `/#…` is pointed at the new pages.

## 12. The owner's answers (2026-12-15)

1. **Old `#` links:** they land on the home glimpse, with no script (section 7). **Approved.**
2. **Year by year (C1):** real, from the winner cards, with the one card without a year under
   "সাল উল্লেখ নেই". **Approved.**
3. **"What to keep ready" on Admission:** **dropped.** The Admission page already has the documents
   list, and the two lists differ (I-20); two different lists on one page would confuse families.
   The list stays on `/apply` only.
4. **The page header:** a light band with the breadcrumb, the H1 and one intro line. **Approved.**
5. **Lighthouse CI:** the 7 Bengali pages are added (section 10). **Approved.**

Also decided:
- The Phase 6 bulk-scheduling test's 30-second wait may be raised, but not what it checks. This is
  noted in DECISIONS.
- Every new and sample string, in three languages, goes into STRINGS as unreviewed.
- Production is built from `main` only until "Promote to Production" is confirmed (section 6).
