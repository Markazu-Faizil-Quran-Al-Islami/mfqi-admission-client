# 11 · Home page: the madrasa's full website, redesigned

> **Since 2026-12-15 the website has eight pages** (`docs/plans/site-pages.md`, owner's decisions of that day). The sections below still describe every section and its words, which stay as they are, but each now lives on one page: Home (hero, news strip, a glimpse of each page), About, Departments, Achievements, Media, Gallery, Admission and Contact, each in Bengali, English and Arabic. §3 is the checklist across all eight pages together (`npm run check:old-site`). New words are listed in `docs/review/STRINGS.md`, item 6.

**Owner's decisions, 2026-12-11.** They change what the home page is and how the whole product looks. Where an older document disagrees with this one, this one wins until that document is updated (§9 lists the edits).

1. The Phase 1 look is rejected. The new look is `DESIGN.md` version 2, approved from the sample in `docs/handoff/design-sample/`.
2. The home page is no longer a short admission landing page. It is the madrasa's whole existing website (`https://mfqi.netlify.app`), **every section of it**, redesigned.
3. Nothing is added: no section, sentence, number, picture or link that is not on the old site, except the items listed in §5 and §6.
4. Nothing is dropped: every section and every item of the old site appears. §3 is the checklist.
5. A "ভর্তি আবেদন" button leads to the online admission form (`/apply`).
6. The home page is in Bengali, English and Arabic, as the old site is. **Only the home page.** The admission form, status page, pledges, terms, privacy, emails, PDFs and the admin stay Bengali.
7. No arch or minaret shapes anywhere.

## 1. Sources

Everything on the home page comes from `docs/handoff/old-site/`:

| File | What it is |
|---|---|
| `i18n.json` | All 129 text keys of the old site in `bn`, `en` and `ar`, exactly as written. **The source of every word** |
| `winners.json` | The 21 achievement cards (13 international, 8 national) with their English and Arabic text, the country list, the rank groups and the flag map |
| `dom-bn.json`, `dom-en.json`, `dom-ar.json` | The old page as the browser rendered it in each language: every block, in order, with its text, links, pictures and `data-` attributes. **The source of structure, order, links, picture files and filter categories** |
| `index.html`, `style.css`, `script.js`, `i18n.js` | The old site's own files, for anything the three above leave unclear (for example the WhatsApp message of the contact form) |
| `MFQI-website-details.md` | The owner's written description of the old site |

Pictures: `public/images/home/` holds the old site's `images/` folder unchanged (same file names and sub-folders `flags/`, `gallery/`), so a `src` in the DOM files maps to `public/images/home/<same path>`. The logo is also at `public/images/brand/logo.jpg`.

Rules for using them:

- Copy text **character for character**. Do not reword, shorten, merge, translate again or "improve" any language. The English and Arabic are the madrasa's own translations.
- The three rendered pages have the same structure (checked: identical element counts in every block; the only difference is one `<em>` in the Bengali support section). So one content shape serves the three languages.
- Some strings hold HTML (`<a>`, `<b>`, `<em>`, `<br>`). Model them as structured content (text runs and links); never render a string as raw HTML.
- Where the old site states one fact in two places with different values, keep each as it stands and list the pair in the pull request. Do not correct the madrasa's facts.

## 2. Routes and languages

| Route | Language | `<html>` |
|---|---|---|
| `/` | Bengali | `lang="bn" dir="ltr"` |
| `/en` | English | `lang="en" dir="ltr"` |
| `/ar` | Arabic | `lang="ar" dir="rtl"` |

- All three are static (`ensureStatic`). The language switch is three plain links; nothing is stored in the browser and no script chooses the language.
- Each page has its own `<title>` (`i18n.json` → `title`) and description (Bengali: the old page's meta description, in `dom-bn.json` → `description`; English and Arabic: `heroSub`, because the old site has no translated description), `hreflang` alternates for the three, and a place in `sitemap.ts`. Search visibility (owner, 2026-12-13): each title and description puts "(MFQI)" right after the madrasa's name, and the English and Arabic descriptions begin with the name and "(MFQI)" before the old sentence; the only words added. Each home page also carries one JSON-LD block (WebSite and EducationalOrganization, `src/lib/structured-data.ts`) built from content only; "MFQI" is in no visible text.
- Menu links are in-page anchors with the old ids (`#home`, `#about`, `#founder`, `#achievements`, `#national`, `#press`, `#departments`, `#media`, `#gallery`, `#admission`, `#support-faq`, `#contact`, `#board-results`). From another page they point to `/#about` and so on (Bengali).
- The other public pages (`/apply`, `/apply/success`, `/status`, `/pledges`, `/terms`, `/privacy`) are Bengali only. They share the header and footer of the Bengali home page, without the language switch.
- Digits follow the page language, as the old site does: Bengali digits on `/`, Latin on `/en`, Arabic-Indic on `/ar`. The text in `i18n.json` already has them; do not convert again.

## 3. The sections, in order (the checklist)

Counts are from the rendered old page and are the same in the three languages. A section is done when every count is met on `/`, `/en` and `/ar`.

| # | Section (old id) | What it holds | `i18n.json` keys |
|---|---|---|---|
| 0 | Top bar | **Removed on every page and width (owner, 2026-12-12).** Its 2 phone links and the address are in the contact section (the address in its full form) and the footer; the email in the footer and the contact section; its 2 social links (Facebook, YouTube) among the footer's 4; the 3 language links are the language button of row 1; the theme switch is in the header. The top bar's own short address line (`topbarAddr`) is kept in `content/` but no longer shown | `topbarAddr` |
| 1 | Header | Logo, the name in two lines, 8 menu links, the "ভর্তি আবেদন" button (§5), the theme switch and the language button (the 3 languages, the current one marked) (owner, 2026-12-12; `DESIGN.md` §7) | `brandMain`, `brandSub`, `nav` |
| 2 | Hero (`#home`) | H1 (the name), the one-line description, 3 buttons (to `#achievements`, `#media`, `#admission`) plus the "ভর্তি আবেদন" button, 2 figures, the logo | `heroH1`, `heroSub`, `heroBtns`, `floatB1`, `floatB2` |
| 3 | World stage | Title, sub-line, 7 countries with flag and rank; each links to `#achievements` | `champTitle`, `champSub`, `champFlags` |
| 4 | Board results (`#board-results`) | Label, title, 3 year tabs; per year 3 figures and a list: 2026 → 7 rows, 2025 → 2 rows, 2024 → 2 rows | `boardEyebrow`, `boardTitle`, `yearTabs`, `board2026Kpis`, `board2026List`, `board2025Kpis`, `board2025List`, `board2024Kpis`, `board2024List` |
| 5 | News strip | The label and 5 news items | `tickerLabel`, `tickerItems` |
| 6 | About (`#about`) | The banner picture, 4 feature cards, label, title, 2 paragraphs, mission and vision (2), the leadership title and 3 leaders | `aboutEyebrow`, `aboutTitle`, `aboutP1`, `aboutP2`, `miniCards`, `mission`, `leadersTitle`, `leaders` |
| 7 | Educational philosophy (no id) | Label, title, sub-line, 5 principles | `pillarsEyebrow`, `pillarsTitle`, `pillarsSub`, `pillars` |
| 8 | Founder (`#founder`) | Photo, label, name, 4 role lines (the fourth holds the phone and email links), the book card (tag, title, publishers, 2 shop links), the biography, the quote, 3 link buttons; then the sermons: label, title, 4 video cards, the "all sermons" link | `founderEyebrow`, `founderName`, `founderRoles`, `bookTag`, `bookTitle`, `bookPub`, `founderBio`, `founderQuote`, `founderBtns`, `bayanEyebrow`, `bayanTitle`, `bayans`, `bayanAll` |
| 9 | International achievements (`#achievements`) | Label, title, sub-line; 2 mode buttons (by rank, by country); 4 rank pills; 11 country pills (all + 10); **13 cards** (9 with a video, 4 with a poster); the playlist button | `intlEyebrow`, `intlTitle`, `intlSub`, `modeBtns`, `rankPills`, `countryAll`, `countryNames`, `countryLong`, `intlRankTitles`, `countUnit`, `watchVideo`, `viewPoster`, `intlPlaylistBtn` + `winners.json` |
| 10 | National achievements (`#national`) | Label, title, sub-line; 4 pills; **8 cards** in 3 rank groups; the highlight banner (title and the channel line) | `natEyebrow`, `natTitle`, `natSub`, `natPills`, `natRankTitles`, `natHighlightTitle`, `natHighlightSub` + `winners.json` |
| 11 | Press (`#press`) | Label, title, sub-line; 9 media names; 2 video reports; the receptions title and 4 points | `pressEyebrow`, `pressTitle`, `pressSub`, `pressLogos`, `pressVideos`, `stateTitle`, `stateList` |
| 12 | Departments (`#departments`) | Label, title, sub-line; 4 departments, each with number, title, text and phone link(s) | `deptEyebrow`, `deptTitle`, `deptSub`, `depts` |
| 13 | Media (`#media`) | Label, title, sub-line; the playlist label and 13 playlist links; 4 filter tabs; **24 video cards**; 3 social cards | `mediaEyebrow`, `mediaTitle`, `mediaSub`, `plLabel`, `playlists`, `vtabs`, `videos`, `socialCtas` |
| 14 | Gallery (`#gallery`) | Label, title, sub-line; **10 pictures** with a caption (title and one line) each; the lightbox | `galEyebrow`, `galTitle`, `galSub`, `gallery` |
| 15 | Admission (`#admission`) | All inside the dark band, in the old site's arrangement (owner, 2026-12-12): label, title, text, the "ভর্তি আবেদন" button (§5) and the syllabus button; the documents title and 3 documents; the directions title and text; the phone box title, 2 rows, 3 phone links and the WhatsApp button; the syllabus title, its show/hide control and **12 classes** | `admEyebrow`, `admTitle`, `admDesc`, `admDocsTitle`, `admDocs`, `admDirTitle`, `admDir`, `phoneBoxTitle`, `phoneLabels`, `waBtn`, `sylTitle`, `sylShow`, `sylHide`, `syllabus` |
| 16 | Support and FAQ (`#support-faq`) | Support: label, title, text, the note, the phone button and the WhatsApp button. FAQ: label, title, **6 questions** | `lillahEyebrow`, `lillahTitle`, `lillahDesc`, `lillahNote`, `lillahWa`, `faqEyebrow`, `faqTitle`, `faqs` |
| 17 | Contact (`#contact`) | Label, title; 3 info items (address, phones, email); the form (name, mobile, message, each with its old label above and a new placeholder (§6), the button, the "sent" note); the map | `contactEyebrow`, `contactTitle`, `contactLabels`, `contactAddr`, `formPh`, `formSubmit`, `formSent` |
| 18 | Footer | Logo and name, the description; the quick-links title and 5 links; the contact title and 4 lines (address; the email on a line of its own, never broken between label and address; the Hifz numbers; the Kitab number: the old third line split at its " · ", owner, 2026-12-12); 4 social links; the copyright line with the year; the system links (§6); back to top | `footerDesc`, `footerQuickTitle`, `footerQuick`, `footerContactTitle`, `footerContactLines`, `footerSocial`, `footerCopy` |

`title` and `dir` are the two remaining keys. That is all 129.

## 4. What changes from the old site (look and behaviour only)

- **Emoji become line icons or are dropped.** The old strings carry emoji (🏆 ▶ 🌍 🎓 📍 📞 🥇 🥈 🥉 ⭐ 📢 📸 📚 and others) and arrows (→, and the syllabus toggle's ▾ ▴). Remove them from the visible text; where a symbol carried meaning, put a Lucide line icon before the label (play → video, phone → phone, map-pin → address, trophy/medal → rank chips use the chip, not an icon). Keep the words exactly.
- **Rank medals** (🥇 ১ম স্থান …) become the rank chip of `DESIGN.md` §7 with the same words.
- **"যোগাযোগ"** in the menu is an ordinary link; the button in the header is "ভর্তি আবেদন".
- **The two floating hero badges** stay as the old site has them, in the new look (owner, 2026-12-12; this replaces "two static figures under the hero buttons"): two small cards on the logo, the first at the upper start with a trophy icon, the second at the lower end with a graduation cap, mirrored on `/ar`; they come in once and float gently, CSS only, still with reduced motion; on phones they sit side by side below the logo. The figures are not repeated under the buttons. `DESIGN.md` §7 (hero) and §9.
- **The news ticker** keeps its five items; it follows `DESIGN.md` §7 (pause button, plain list with reduced motion).
- **The scroll entrance is back** (owner, 2026-12-13, reversing the earlier decision; `DESIGN.md` §9): the parts the old site marked `.reveal` fade and rise into place once as they enter the screen; cards side by side come one after another. Counter animations stay dropped. The sticky header and the current-section highlight in the menu stay.
- **Share preview** (owner, 2026-12-13): every public page has Open Graph and Twitter card tags with `public/images/brand/share.jpg` (the logo on white, 1200x630) and only words the pages already have (`src/lib/share-metadata.ts`); staff and dev pages have none.
- **The map** points at the madrasa's own Google Maps listing instead of the old address search (`docs/10-OPEN-ITEMS.md` I-20).
- **The current-section highlight is CSS only** (owner, 2026-12-12): `scroll-target-group` on the menu and `:target-current` on its links, as a progressive enhancement with no JavaScript. Browsers without it (at the time of writing, Safari and Firefox) show no highlight; the menu works the same.
- **The language switch changes its look** (owner, 2026-12-12, replacing the three pills of 2026-12-12's first round): it is one button in the header, the globe, the current language's short name ("বাং", "EN", "ع") and a chevron, that opens a small list of the three languages ("বাংলা", "العربية", "English"; "English" for the old "EN"), without the old site's flag pictures. It is a native `popover`: no JavaScript. On phones it sits in the menu sheet's top row with the theme switch.
- **Layouts copied from the old site** (owner, 2026-12-12; `docs/handoff/old-site/index.html` and `style.css`, in the new tokens): the board results' three figure cards; the four department cards (lime top line, the old line icon in a dark tile, the faint number); the gallery (two large pictures, then rows of four, the caption over the picture on a dark scrim); the admission section inside the dark band (the documents and directions as panels, the phone card beside them, the syllabus below); the round red play button on every video picture. The top bar is gone (§3 row 0).
- **Centered, with start-aligned cards** (owner, 2026-12-12, second round, and 2026-12-13; `DESIGN.md` §5, Alignment): at every width the page is centered, except the text inside cards with a picture on top, the receptions card (with its bullets), the department cards, the social cards, the FAQ and the gallery captions, which are start-aligned; the contact form's labels and fields and the hero's layout keep their own alignment. The social cards are solid YouTube red, Facebook blue and `--bg-dark`, as on the old site; the gallery captions sit on a short dark scrim at the very bottom of the picture, white and start-aligned (owner, 2026-12-13, fourth round). The admission section has its header on top, centered, and below it the documents and directions beside the department contact card; the map has a 4px border in the brand green (lime in dark mode). On phones the founder's role lines are split at their dash, which is not shown there; no word changes. Phone numbers and email addresses are never underlined. The map has a 2px border (`--border-map`). The page and the header share a 1304px width; the header's links have fluid spacing.
- **Language and theme are not read from `localStorage` or `?lang=` / `?theme=`** for the language; the language is the route. The theme switch is the existing `next-themes` one.
- **Videos open YouTube in a new tab**, as on the old site (`target="_blank"`, `rel="noopener"`). No embedded player. Thumbnails are the local files in `public/images/home/`; never hot-link `i.ytimg.com`.
- **The contact form** sends nothing to our server. It opens `https://wa.me/8801777754011?text=…` with the old site's message (see `script.js`, the `contactForm` handler: "আসসালামু আলাইকুম।", নাম, মোবাইল, then the message), then shows `formSent`. It is not an admission form: no Turnstile, no database.
- **The map** is the old Google Maps `<iframe>` (same `src`), `loading="lazy"`, with its title. If a Content-Security-Policy is set, allow only that frame source.
- **Filters and tabs** work as on the old site (year tabs; international by rank or by country; national by rank; videos by category, from the `data-` attributes in the DOM files), built as `DESIGN.md` §7 describes.

## 5. The "ভর্তি আবেদন" button

- Three places on the home page: the header, the hero (first of the actions) and the admission section. Always a link to `/apply` (Bengali).
- It is always shown. Whether registration is open is the `/apply` page's business (it already shows the closed notice), so the home page does not read `getPublicConfig()`.

## 6. Words that are not on the old site

These few are needed by the new parts. They are proposals; the madrasa approves them (`"reviewed": false`). Add nothing beyond this list without asking.

| Where | Bengali | English | Arabic |
|---|---|---|---|
| The admission button | ভর্তি আবেদন | Apply for Admission | طلب القبول |
| Menu button (label for screen readers) | মেনু | Menu | القائمة |
| Close the menu / lightbox | বন্ধ করুন | Close | إغلاق |
| Lightbox previous / next | আগের ছবি / পরের ছবি | Previous photo / Next photo | الصورة السابقة / الصورة التالية |
| Theme switch | ডার্ক মোড চালু করুন / লাইট মোড চালু করুন | Turn on dark mode / Turn on light mode | تفعيل الوضع الداكن / تفعيل الوضع الفاتح |
| Language button and its list (label for screen readers) | ভাষা | Language | اللغة |
| Language button, the short name it shows (owner, 2026-12-12, second round; the list keeps the full names; `content/home/data.json`) | বাং | EN | ع |
| News strip pause / play | থামান / চালু করুন | Pause / Play | إيقاف / تشغيل |
| Skip link | মূল অংশে যান | Skip to main content | انتقل إلى المحتوى |
| Back to top (the old site has it in Bengali only) | উপরে যান | Back to top | العودة إلى الأعلى |
| Footer system links | আবেদনের অবস্থা · অঙ্গীকারনামা · শর্তাবলী · গোপনীয়তা নীতি · অ্যাডমিন লগইন | Application status · Pledges · Terms · Privacy policy · Admin login | حالة الطلب · التعهدات · الشروط · سياسة الخصوصية · دخول الإدارة |
| Contact form placeholders (owner, 2026-12-12; the labels above the fields stay) | আপনার পুরো নাম লিখুন · ০১XXXXXXXXX · আপনার বার্তা এখানে লিখুন | Enter your full name · 01XXXXXXXXX · Write your message here | اكتب اسمك الكامل · 01XXXXXXXXX (shown left to right) · اكتب رسالتك هنا |
| The 404 page (Bengali only, like every page but the home pages; `content/ui.json` → `not_found`) | এই পৃষ্ঠাটি পাওয়া যায়নি। · the link to the home page uses the menu's own word, হোম | — | — |

The footer system links go to `/status`, `/pledges`, `/terms`, `/privacy` and `/admin/login`. Those pages are Bengali.

**Moved, not deleted:** the five admission steps and the "what to keep ready" list of the old `content/pages/home.json` are not on the home page any more (the owner allows nothing extra there). They open the `/apply` page, above the form, in Phase 3. The hero's "registration open / closed" badge is gone; `/apply` shows that state. Since Phase 2A they wait in `content/pages/apply.json`, unchanged.

## 7. Content model

- Replace `content/pages/home.json` with the home content in three languages. Suggested: `content/home/bn.json`, `content/home/en.json`, `content/home/ar.json` (one shape, one Zod schema) for the words, and `content/home/data.json` for what does not change with language (links, picture paths and sizes, YouTube ids, filter categories, the order of cards). `content/site.json` takes the logo path, the social links, the phone list by department and the two email addresses, replacing its `{{TODO}}` values for the logo and the public email.
- Each language file carries `"reviewed": false` and a `_source` line naming the old site and the date it was read (2026-12-11).
- **A test proves nothing was lost:** `tests/content/home-source.test.ts` walks every string of `docs/handoff/old-site/i18n.json` and `winners.json` for each language and asserts that, after removing the emoji and arrows of §4 and HTML tags, it is present in that language's content. A second test asserts the counts of §3.
- `npm run content:check` covers the new files.

## 8. Performance

`docs/00-PERFORMANCE.md` stays the rule. For this page:

- The page shows 67 picture files 116 times (flags and the logo repeat). Measured after Phase 2B (2026-12-12), on each of `/`, `/en` and `/ar`: all 67 files appear, and the default state shows 103 pictures. The difference to 116 is the three flags of the old language switch, dropped by the owner on 2026-12-12 (§4), and the ten flags of the country filter, which the old page also kept hidden until "by country" was chosen. Hidden until asked for: the arrangement by country (47 pictures: its 13 cards, their chips, the group and filter flags) and the 10 large pictures of the lightbox. The site's own logo file (`public/images/brand/logo.jpg`) is the 68th. Every one through `next/image` with real width, height and `sizes`; only the hero logo is `priority`; everything below the fold is lazy. No picture is sent wider than it is shown.
- Server Components by default. Prefer the platform over React state: `<details>` for the FAQ and the syllabus, `<dialog>` for the lightbox and the menu sheet, plain links for the language switch. A client component is allowed for: the theme switch (exists), the menu sheet, the tab and filter groups, the lightbox, the news strip pause, the contact form.
- The JavaScript budget on `/` stays 150 KiB brotli (measured baseline after Phase 1: 137.8 KiB, 12.2 KiB left). Measure with `npm run perf:js` after each client component. **If the page cannot fit, stop and report the measured size of each client component; the owner decides.** Do not drop a section, an interaction's accessibility, or change the budget on your own.
- Add `/en` and `/ar` to `lighthouserc.json` and to the JavaScript budget list (same budget as `/`).
- Fonts by route are in §9 (the edit to `00-PERFORMANCE.md` §3).

## 9. Edits to the other documents

`DESIGN.md` and `CLAUDE.md` arrive already rewritten in this pack. Make these edits in the first pull request (Phase 1R) and show the diff:

- **`docs/00-PERFORMANCE.md` §3, fonts:** replace the three families with: Anek Bangla (400, 500, 600, 700; subsets `bengali`, `latin`) on every page, preloaded; Amiri (400, 700; `arabic`) where Arabic lines or labels appear, not preloaded; Aref Ruqaa (700) and Noto Naskh Arabic (400, 500, 600, 700) on `/ar` only, with Noto Naskh Arabic preloaded there. §3, images: the home page now has many pictures; add the rules of §8 above. §3, scripts: add the client components of §8. §4: add `/en` and `/ar` at 150 KiB; update the baseline line to 137.8 KiB after Phase 1. §5: add `/en`, `/ar` to the Lighthouse list.
- **`docs/01-PROJECT.md`:** record the seven decisions at the top of this file with their date; the product is now the madrasa's website plus the admission system.
- **`docs/02-SITE-STRUCTURE.md`:** routes table gains `/en` and `/ar`; "All text is Bengali" becomes the rule of decision 6; the public layout and the Home section are replaced by a pointer to this file; `/apply` gains the steps and the "keep ready" list above the form; `sitemap.ts` lists the eight public pages.
- **`docs/03-CONTENT.md`:** the files table gains the home files of §7; "Bengali everywhere" becomes decision 6; the Arabic rule now also allows the Arabic home page text, which comes only from the old site; add the verbatim rule of §1 for all three languages.
- **`docs/07-BUILD-PLAN.md`:** insert Phase 1R, replace Phase 2 with 2A and 2B (§10 below); Phase 3 opens `/apply` with the steps.
- **`docs/10-OPEN-ITEMS.md`:** close the logo item (supplied through the old site: `public/images/brand/logo.jpg`), the public email item (`mfqi.dhaka@gmail.com`, from the old site) and the items about version 1 colors and fonts (decided 2026-12-11). Add: (a) the madrasa approves the words of §6; (b) should `mfqi.org` itself show this site instead of only `registration.mfqi.org`? (answered 2026-12-12: the site is `https://mfqi.org`, with the admission pages and the admin as paths on it; `10-OPEN-ITEMS.md` I-7, I-16) (c) the old site's facts should be re-read by the madrasa before launch.

## 10. Build phases

**Phase 1R — the redesign of the design system.** Tokens, fonts and every existing component move to `DESIGN.md` version 2; `decor/frame.tsx` (the arch) and `decor/star-pattern.tsx` are deleted; a rings-and-arc component and a section label are added; `/dev/components` shows the new look in light, dark and RTL; the document edits of §9; the design-token tests updated. No home page yet.
Done: checks green, `/dev/components` screenshots at 375 and 1440 in light and dark match the sample's look, JavaScript on `/` not above its Phase 1 size.

**Phase 2A — layout and the first half.** The content model and its tests (§7); the three language routes; top bar, header, menu sheet, footer; sections 2 to 8 of §3 (hero to founder) in three languages.
Done: the counts of §3 for sections 0 to 8 and 18 on `/`, `/en`, `/ar`; budget met on all three.

**Phase 2B — the second half and the legal pages.** Sections 9 to 17 (achievements to contact) in three languages; `/pledges`, `/terms`, `/privacy`; `sitemap.ts`, `robots.ts`; `getPublicConfig()` (needed from Phase 3). Built 2026-12-12 with the owner's answers of that day: the second copy for "by country", one link per achievement card and per phone number, visible labels on the contact form, the view counts and the WhatsApp message in Bengali on all three pages (I-18), the sitemap with the six live pages.
Done: every count of §3 on the three routes; the source test of §7 passes; budget met; the owner has seen the three pages on the preview link.

Phases 3 to 9 keep their order.
