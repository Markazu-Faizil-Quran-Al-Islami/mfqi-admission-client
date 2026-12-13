# DESIGN.md — মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা · Website and admission system

> **Version 2 (2026-12-11).** It replaces version 1 (emerald and gold, Noto Serif Bengali, the mihrab arch), which the owner rejected after Phase 1.
> **Approved by the owner on 2026-12-11** from the sample in `docs/handoff/design-sample/` (three pages: Bengali light, Bengali dark, Arabic). Where this file and the sample differ in a spacing value, this file wins; where this file is silent, copy the sample.
> **Brand source:** the madrasa's logo (`public/images/brand/logo.jpg`). Every brand color below was measured from it. The owner asked for a modern look, the logo's colors, Bengali, English and Arabic on the home page, a beautiful Arabic face, and no arch or minaret shapes.
> All values live once as theme tokens in `src/app/globals.css`. Components use the tokens, never raw values.

## 1. Brand in one line

The logo, opened out into a page: a deep teal field, the lime crescent as a single bright accent, clean white panels. Modern and calm; the photographs and results carry the pride, the interface stays quiet.

## 2. Logo

| File | Use |
|---|---|
| `public/images/brand/logo.jpg` | The round emblem (800×800, white corners). Always shown as a circle (`border-radius: 50%`) |
| `src/app/icon.png`, `src/app/apple-icon.png` | Browser tab icon and home-screen icon, made from the logo |

Rules:

- Through `next/image`. Header: 56px (48px on phones), beside the name in two lines. Hero: 62% of its column (at most 300px), with an 8px white ring and a soft shadow. `alt` = the madrasa's name in the page's language; in the header the image is decorative (`alt=""`) because the name stands beside it.
- Never stretch, recolor, rotate or crop it, and never redraw it. No white version exists; on the dark band the logo keeps its white disc and gets the white ring.

## 3. Colors

Every token has a light and a dark value. Dark mode is chosen, not inverted.

### Brand and surfaces

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg-page` | `#F3F8FA` | `#061C25` | Page background |
| `--bg-surface` | `#FFFFFF` | `#0C2C39` | Cards, panels, form, tables, dialogs, alternate full-width bands |
| `--bg-muted` | `#E6EFF2` | `#123644` | Table header, hover row, chips at rest, form section title bar |
| `--bg-header` | `#FFFFFF` | `#082631` | Public header |
| `--bg-topbar` | `#072F3E` | `#041319` | Top bar above the header |
| `--bg-dark` | `#0A3F52` | `#0A3F52` | The dark band: hero, admission band, footer, admin sidebar |
| `--color-primary` | `#0E6A86` | `#6CD0EC` | Links, section labels, big numerals, outline buttons, focus ring |
| `--color-primary-hover` | `#0A3F52` | `#9BE0F4` | Hover of the above |
| `--color-action` | `#0B6B45` | `#B7D748` | The primary button (one per section): ভর্তি আবেদন, form submit, the main action of an admin screen |
| `--on-action` | `#FFFFFF` | `#1F3A06` | Text on `--color-action` |
| `--color-selected` | `#0A3F52` | `#20B5DD` | The active tab, filter pill or admin menu item |
| `--on-selected` | `#FFFFFF` | `#052029` | Text on `--color-selected` |
| `--color-lime` | `#B7D748` | `#B7D748` | The accent: label bar, crescent arc, rank chip, the active language, the primary button on `--bg-dark` |
| `--on-lime` | `#1F3A06` | `#1F3A06` | Text on lime |
| `--color-cyan` | `#20B5DD` | `#20B5DD` | The thin second arc on `--bg-dark`. Decoration only |
| `--color-video` | `#E62117` | `#FF4E45` | The round play button on every picture that opens a YouTube video, with a white triangle (owner, 2026-12-12). Only there |
| `--brand-youtube` | `#D52019` | `#D52019` | The YouTube social card (owner, 2026-12-13): a YouTube red with white text |
| `--brand-facebook` | `#1565D8` | `#1565D8` | The Facebook social card: a Facebook blue with white text |

On `--bg-dark` the primary button is always lime with `--on-lime` text, in both modes.

### Text and lines

| Token | Light | Dark | Use |
|---|---|---|---|
| `--text-heading` | `#0B2A33` | `#E8F3F6` | Headings |
| `--text-body` | `#0B2A33` | `#E8F3F6` | Paragraphs, table cells, field values (same ink as headings) |
| `--text-muted` | `#48606A` | `#A3BCC5` | Sub-headings under a title, card notes, hints, timestamps |
| `--text-inverse` | `#FFFFFF` | `#FFFFFF` | Text on `--bg-dark` and `--bg-topbar` |
| `--text-inverse-muted` | `#CDE4EB` | `#CDE4EB` | Secondary text on `--bg-dark` and `--bg-topbar` |
| `--border` | `#D8E5EA` | `#1D4656` | Card outlines and dividers (decorative) |
| `--field-border` | `#5E7A85` | `#7C9BA6` | Border of inputs, selects, checkboxes |
| `--focus` | `#0E6A86` | `#6CD0EC` | Focus ring: 3px solid, 2px offset. On `--bg-dark` and `--bg-topbar` the ring is `#FFFFFF` |

### State colors (reserved; never used as chart series)

| Token | Light text / background | Dark text / background | Use |
|---|---|---|---|
| `--success` / `--success-bg` | `#17603F` / `#E4F2EA` | `#5FD1A0` / `#12332A` | Passed, admitted, email sent, saved |
| `--warning` / `--warning-bg` | `#8A5A00` / `#FBF1DA` | `#E8B84A` / `#33290F` | Exam scheduled, deadline near, email not sent |
| `--error` / `--error-bg` | `#B42318` / `#FBECEA` | `#FF8A7A` / `#3A1814` | Failed, absent, cancelled, invalid field, required `*` |
| `--info` / `--info-bg` | `#1D5C91` / `#E6F0F9` | `#7DB7E8` / `#12283A` | Pending, neutral notices |

### Contrast (measured, WCAG 2.1)

| Pair | Ratio | Rule |
|---|---|---|
| `#0B2A33` on `#FFFFFF` / `#F3F8FA` / `#E6EFF2` | 15.1 / 14.1 / 12.9 | Text anywhere |
| `#48606A` on `#FFFFFF` / `#F3F8FA` / `#E6EFF2` | 6.7 / 6.2 / 5.7 | Muted text is fine on all three surfaces |
| `#0E6A86` on `#FFFFFF` / `#F3F8FA` / `#E6EFF2` | 6.1 / 5.7 / 5.3 | Links, labels, numerals |
| `#FFFFFF` on `#0B6B45` | 6.6 | Primary button |
| `#FFFFFF` on `#0A3F52` | 11.4 | Active tab; white text on the dark band |
| `#CDE4EB` on `#0A3F52` / `#072F3E` | 8.6 / 10.7 | Secondary text on the dark band and the top bar |
| `#B7D748` on `#0A3F52` | 6.9 | Lime text and lines on the dark band |
| `#1F3A06` on `#B7D748` | 7.7 | Text on lime |
| `#B7D748` on `#FFFFFF` | 1.6 | **Lime is never text, never a thin icon and never the only edge of a control on a light surface.** It is a fill with `--on-lime` text, or decoration |
| `#20B5DD` on `#0A3F52` | 4.7 | The cyan arc (a line, 3:1 needed) |
| `#FFFFFF` on `#E62117` / dark `#FF4E45` | 4.6 / 3.3 | The play button's triangle (an icon, 3:1 needed) |
| `#FFFFFF` on `#D52019` / on `#1565D8` | 5.2 / 5.4 | The white text of the YouTube and Facebook social cards |
| `#5E7A85` on `#FFFFFF` | 4.6 | Field borders (3:1 needed) |
| `#D8E5EA` on `#FFFFFF` | 1.3 | Decorative borders only; never the only boundary of a form field |
| State text on its own background / on `#FFFFFF` | 5.3 to 6.5 / 5.9 to 7.6 | Fine at 14px and above |
| Dark: `#E8F3F6` on `#0C2C39` / `#061C25` / `#123644` | 12.9 / 15.5 / 11.4 | Text |
| Dark: `#A3BCC5` on `#0C2C39` / `#061C25` / `#123644` | 7.4 / 8.8 / 6.4 | Muted text |
| Dark: `#6CD0EC` on `#0C2C39` / `#061C25` | 8.3 / 9.9 | Links, labels, numerals |
| Dark: `#052029` on `#20B5DD` | 7.0 | The active tab in dark mode has **dark** text |
| Dark: `#7C9BA6` on `#0C2C39` | 4.9 | Field borders |
| Dark: state text on `#0C2C39` / on its own background | 6.4 to 7.9 / 6.9 to 7.8 | Fine |

No gradients on text or as section backgrounds; the one gradient is the gallery caption's short scrim (§7; owner, 2026-12-13, fourth round). No purple, no neon, no gold. No colors outside this file except the chart series in section 10 and the photographs.

## 4. Typography

| Script | Family | Weights | Use |
|---|---|---|---|
| Bengali and Latin | **Anek Bangla** | 400, 500, 600, 700 | Everything in Bengali and English: headings, text, forms, the admin. English uses the family's own Latin letters |
| Arabic, the name | **Aref Ruqaa** | 700 | Only the madrasa's name on the Arabic home page: the header name and the hero heading |
| Arabic, headings | **Amiri** | 400, 700 | Arabic headings and large numerals on the Arabic home page; the Arabic lines of `content/site.json`; the Arabic labels of the admission form |
| Arabic, text | **Noto Naskh Arabic** | 400, 500, 600, 700 | Arabic paragraphs, menus, buttons and tables on the Arabic home page |

- All through `next/font/google` (self-hosted at build, no request to Google at runtime), `display: swap`. No other families. Which families load on which route: `docs/00-PERFORMANCE.md` §3.
- PDFs are separate: they keep the bundled Noto Sans Bengali and Amiri files in `assets/fonts/`.
- Bengali needs more line height than Latin: body 17px / 1.7 (16px on phones), small text 14px / 1.6, never below 13px. Arabic body 19px / 1.7 (17px on phones) because naskh looks small at the same size. Never set `letter-spacing` on Bengali or Arabic. Never use `text-transform`.
- **Hero heading (H1):** `clamp(38px, 4.2vw, 60px)`, weight 700, line height 1.25 (Arabic 1.4). The madrasa's name is two lines: the first in 700, the second in 400, same color. No colored word in a heading.
- **H2** `clamp(30px, 3.2vw, 44px)` / 1.35 (Arabic 1.5), 700, `text-wrap: balance`. **H3** 24px / 1.35, 700. Panel title (the world-stage panel) 27px. Admin page title 24px / 1.4.
- **H1 of an inner page** (`/apply`, `/status`, `/pledges`, `/terms`, `/privacy`): the H2 size, `clamp(30px, 3.2vw, 44px)` / 1.35, 700. The hero size above is for the home page's hero only.
- **Big numerals** (results, statistics): `clamp(38px, 4.2vw, 60px)` / 1.25, 700, `--color-primary`. Hero figures: 30px / 700 in lime. Stat tile number in the admin: 32px / 700.
- **Section label** (the small line above an H2): 17px / 600 in `--color-primary`, with the lime bar before it (§8). It is the old site's own text, never invented, and never uppercase.
- Lead paragraph under an H2: 18px in `--text-muted`, at most 60 characters a line.
- Numbers in tables and stat tiles: `font-variant-numeric: tabular-nums`. Digits follow the page language: Bengali digits in Bengali, Arabic-Indic digits in Arabic, Latin in English; registration numbers and emails are always Latin.
- Links inside paragraphs are `--color-primary` and underlined, except a phone number or an email address: those are never underlined anywhere, also on hover; the focus ring stays (owner, 2026-12-12, second round).

## 5. Layout and spacing

- Spacing scale (px): 4, 8, 12, 16, 24, 32, 40, 48, 64, 96. Nothing in between; where the sample uses a value between two steps, take the nearer step. The scale governs gaps and padding between elements; component dimensions written in §7 stand as written.
- Public site: max content width 1304px (1240px inside the 32px sides), side padding 32px (16px on phones). Reading column and the admission form: 760px. Section padding 96px top and bottom (64px on phones). Gap between a section's header and its content: 40px. The header's row and every section share this width and these sides, so their left and right edges match at every window width; the width is what the header needs with its links at full spacing (owner, 2026-12-12, second round).
- **Alignment (owner, 2026-12-13, replacing the earlier rules):** the home page is centered at every width: labels, headings, lead lines, block titles, paragraphs, lists, table cells and the contents of cards, panels and boxes (result cards, principle cards, the four about cards, the leaders list, the admission boxes, the phone card, the syllabus, the footer on phones; from 761px the footer columns are start-aligned). In the two-column sections each column's content is centered inside its own column. Those lists have no bullet dots. Start-aligned at every width instead: the text inside every card with a picture on top (media videos, sermons, press reports, international and national achievement cards), the receptions card (with its bullet markers, as on the old site), the department cards (icon, title, text, phone links), the admission's documents and directions boxes on phones (the documents list with its bullets; owner, 2026-12-13, fourth round), the social cards, the FAQ's questions and answers, and the gallery captions. The contact form's labels and fields and the hero's layout keep their own alignment; the news strip is a moving line.
- Sections alternate between `--bg-page` and a full-width `--bg-surface` band with a 1px `--border` line above and below. The dark band (`--bg-dark`) is used for the hero, the admission section and the footer only.
- Grids collapse by themselves: `repeat(auto-fit, minmax(min(<min>px, 100%), 1fr))`. Cards: min 330px. Department and feature columns: min 250px. Flags: min 84px. Never a horizontal scroll on the page at any width from 320px.
- Admin: sidebar 264px on `--bg-dark` (a sheet on phones and tablets ≤ 1100px), top bar 64px, content max width 1440px with 24px padding (16px on phones).
- Breakpoints: the home page's menu, per language (owner, 2026-12-12, second round): the eight links show from 1200px in Bengali, 1208px in English and 944px in Arabic, the first window widths at which the whole header row fits one line with no link wrapped, its links at their tightest, 3px sides and a 2px gap (measured: the row then needs 1112px, 1123px and 857px, plus the page's 64px of sides and up to 17px of scrollbar, which media queries count as window width; owner, 2026-12-12, second round); below that the menu button takes their place, tablet ≤ 1100px (the admin sidebar becomes a sheet), phone ≤ 760px (the header is one row: the menu button, the logo, the name, "ভর্তি আবেদন"; owner, 2026-12-12).
- Arabic pages are `dir="rtl"`. Use logical properties (`margin-inline`, `padding-inline`, `inset-inline`, `text-align: start`) everywhere, so one set of components serves both directions. Phone numbers, emails and registration numbers stay `dir="ltr"`.

## 6. Radius and shadow

| Token | Value | Use |
|---|---|---|
| `--radius-pill` | 999px | Buttons, tabs, filter pills, chips, the language switch |
| `--radius-card` | 22px | Cards, panels, the results table, dialogs, images inside a card |
| `--radius-field` | 12px | Inputs, selects, textareas, the menu button |
| `--radius-flag` | 6px | Flag images |
| `--shadow-raised` | `0 18px 44px rgba(10,63,82,.14)` (dark: `0 18px 44px rgba(0,0,0,.45)`) | A panel that overlaps another section (the world-stage panel), dialogs, the lightbox |
| `--shadow-logo` | `0 0 0 8px rgba(255,255,255,.96), 0 30px 60px rgba(0,0,0,.35)` | The hero logo only |

Ordinary cards have no shadow: a 1px `--border` outline (`box-shadow: 0 0 0 1px`) on `--bg-surface`, or `--bg-page` when the card sits on a `--bg-surface` band.

## 7. Components

**Buttons** — pills. Min height 52px in the hero and the admission band, 46px in the header, 48px in forms and the admin (never below 44px). **Every control this file gives as 46px (the header button, the menu button, tabs and filter pills) is 48px on phones (≤ 760px) and 46px above.** Padding 0 26–30px, 600/700. One primary button per section.

| Variant | Look | Hover |
|---|---|---|
| Primary | `--color-action`, text `--on-action`, 700 | 8% darker (light) / 8% lighter (dark) |
| Primary on `--bg-dark` | lime, text `--on-lime`, 700 | 6% lighter |
| Outline | transparent, 1.5px inset line and text `--color-primary`, 700 | `--bg-muted` |
| Outline-light (on `--bg-dark`) | transparent, 1.5px line `rgba(255,255,255,.55)`, white text | `rgba(255,255,255,.10)` |
| Text link button (on `--bg-dark`) | no box, white text 600, an icon before the label where the old site had a symbol | underline |
| Ghost (admin tables, icon buttons) | no box, text `--text-body` | `--bg-muted` |
| Danger | `--error` text and border; filled `--error` only inside a confirm dialog | `--error-bg` |

Disabled: 50% opacity, no hover. **Loading: a `<Spinner />` before the label, the label stays, the button is disabled; every async button has this state.** Screen readers hear the pending words (the form's submit button: `content/form.json` → `submit_pending`) from a status region beside the button; they are never shown.

**Public site parts** (each is in the sample unless marked *by analogy*)

- **Top bar:** removed on every page and width (owner, 2026-12-12). Its phone numbers, email, address and social links are in the footer and the contact section.
- **Language button** (owner, 2026-12-12): a 16px globe, the current language's short name in its own `lang` ("বাং", "EN", "ع"; the full name for screen readers) and a 16px chevron, 44px tall, 10px sides, 1.5px `--border` outline, pill (owner, 2026-12-12, second round). It opens a small list (a native `popover`, no JavaScript: Escape and a click outside close it, its links follow the button in the Tab order) on `--bg-surface` with `--radius-card`, the 1px outline and `--shadow-raised`: the three languages by their full names as 44px links, each in its own language and script; the current one `--color-selected` with `--on-selected` text, a check icon and `aria-current="page"`. In the header it opens under the button; in the menu sheet under the sheet's top row. Shown on the home pages only; the other pages are Bengali.
- **Header:** `--bg-header`, a 1px `--border` line below, sticky, one row at every width (owner, 2026-12-12). In the 1304px content width (§5). From 1200px in Bengali, 1208px in English and 944px in Arabic (§5): the logo (56px) and the name in two lines (first line 22px / 700, second 15px `--text-muted`), the eight links (15px / 500, 44px tall, never wrapped, 2px apart; the current section's link is `--color-primary`). Their side padding is fluid (owner, 2026-12-12, second round): `clamp(3px, (100cqi − K) / 16, 10px)`, where `100cqi` is the header row's own width (the row is a size container) and K what the rest of the row takes in that language plus the gaps and 4px to spare (1068px Bengali, 1079px English, 813px Arabic). So the links have 3px sides where they first show, and Phase 2B's 10px from a 1240px row; they never touch and the row never overflows, the primary button "ভর্তি আবেদন" (46px, 20px sides), the theme switch (44px) and the language button, 6px apart; the row's items are 8px apart (owner, 2026-12-12, second round). "যোগাযোগ" is an ordinary link. Below those widths the eight links collapse into a 46px menu button (three-line icon, 1.5px `--border` line, `--radius-field`) at the start of the row, before the logo, as on phones (owner, 2026-12-13, sixth round); the apply button, the theme switch and the language button stay at the far end. It opens a sheet. On phones (≤ 760px) the row is, with 8px sides and 4px gaps (owner, 2026-12-12, second round): the menu button (36px drawn, 44px target), the logo (32px, 6px before the name), the name in two lines (13px / 700 and 13px; the first line 14px from 360px), and "ভর্তি আবেদন" at the far end (13px, the same 8px padding on all four sides, about 32px tall, its tap area 44px through an invisible `::before`). The gaps between the menu button, the logo and the name are equal and flexible (owner, 2026-12-13): from 4px up to 12px as the row has room, smaller again where the name is longer; room beyond that stays between the name and the button at the far end. The button is always on one line, from 320px: where the row is too narrow, its text shrinks first, then the name's first line, fluidly, never below 11px (at 320px: Bengali button 11.9px, name 13px; English button 11px, name 11.8px; Arabic 13px throughout). The theme switch and the language button are in the menu sheet's top row there: at the start of the row, on the same line as the close button. Every target is 44px or more, through an invisible `::before` where the control is drawn smaller.
- **Hero:** `--bg-dark`, padding 84px top and 176px bottom so the world-stage panel can overlap it by 112px. Left column: H1, the one-line description (22px, `--text-inverse-muted`), the actions (primary lime button; outline-light button; two text link buttons). Right column (at most 430px): the logo inside the rings and arcs (§8), with the old site's two small cards on it (owner, 2026-12-12). Each card: `--bg-surface`, `--radius-card`, `--shadow-raised`, padding 12px 16px; a 24px line icon in `--color-primary` (trophy for the first, graduation cap for the second), the figure 18px / 700 `--text-heading` over its line 14px `--text-muted`. The first sits on the upper start side of the logo, the second on the lower end side, over the rings but clear of the calligraphy in the logo's middle; mirrored on `/ar`. They come in, float once for 5 seconds and rest, and float again while the pointer is over the logo column (§9). The figures are said only here, not again under the buttons. On phones the logo column comes after the text, and the two cards sit side by side below the logo, never over it.
- **World-stage panel:** the title and its line centered; on phones the flags are 84px wide in centered rows, so the seventh sits alone in the middle of the last row (owner, 2026-12-12, second round). `--bg-surface`, `--radius-card`, `--shadow-raised`, padding 32px 40px (16px sides on phones). Title 27px / 700 and the sub-line `--text-muted` on one baseline. Then the seven countries in one row (three a row on phones): flag 66×44 with `--radius-flag` and a 1px outline, the country name 600, the rank chip.
- **Rank chip:** pill, 15px / 700, padding 7px 14px. First place: lime with `--on-lime`. Any other place: no fill, a 1.5px `--border` line, `--text-body`; on a picture (the achievement cards) it is filled with `--bg-surface`, so it stays readable on any photo. The same chip sits on the top corner of an achievement card's picture.
- **Section header:** the section label, the H2, then the lead paragraph, 8px apart. Centered (§5, Alignment); the lead line is one line where it fits the content width, otherwise two balanced lines (`text-wrap: balance`) (owner, 2026-12-12). Inside one column of a two-column section it is centered inside that column, at most 820px wide (owner, 2026-12-12, second round). Tabs and filter pills below it are centered.
- **Tabs and filter pills:** a radio group, without JavaScript (owner, 2026-12-12): a `<fieldset>` named by the section's title (its `<legend>`, for screen readers), one native radio per pill, visually hidden inside its `<label>`; the arrow keys move between them. The checked radio's panel or cards show through CSS `:has(:checked)`, written inside `@supports selector(:has(*))` so that a browser without `:has()` shows everything instead of nothing. A panel or card that the rule hides carries no display utility of its own (`flex`, `grid`, `block`): utilities come after the rule and would keep it shown; lay out its inside with a wrapper or `space-y-*`. The year tabs of the board results and the filters of Phase 2B (achievements by rank or by country, the national ranks, videos by category) use this one pattern: in an element with `.filter`, pill n (1 and up; 0 is "all") hides every `[data-group]` of another index; in `.modes`, the two arrangements of the international achievements are `[data-mode-panel]`, and the arrangement by country is a second copy of the cards, hidden until it is chosen, so the reading and tab order always match the screen (owner, 2026-12-12). `tests/unit/design-tokens.test.ts` checks that no panel, group or slide has a display utility. The pills: 46px tall, 20px side padding, 600. Checked: `--color-selected` with `--on-selected`. At rest: no fill, 1.5px `--border` line, `--text-body`; hover `--bg-muted`. Keyboard focus on the radio draws the focus ring around its pill. A filter that changes what is shown never moves the page.
- **Figure row:** three figure cards (`--bg-surface`, the 1px outline, `--radius-card`), each a big numeral (§4) over one `--text-muted` line, centered; three columns from 761px, stacked on phones, as the old site arranges them (owner, 2026-12-12).
- **Results table:** a real `<table>` inside a `--bg-surface` box with `--radius-card` and the 1px outline. Row header cell (the class) 34% wide, 700; detail cell regular; 16px 28px cell padding; 1px `--border` line between rows, none after the last. On phones each class is its own card (`--bg-surface`, the 1px outline, `--radius-card`, 12px apart): the class above its detail (owner, 2026-12-12). On phones the three year tabs are one per row, full width.
- **Achievement card:** `<article>`, `--radius-card`, 1px outline. Picture on top at 16:9, `object-fit: cover` (posters marked `contain` in the data keep `object-fit: contain` on `--bg-muted`), the rank chip on its top start corner. On a `--bg-surface` band the card is `--bg-page`, and the other way round. Cards sit in groups: the group's title as H3 (with the flag in the arrangement by country) and a count pill at the far end. Body padding 24px: flag 30×20 + the country in `--text-muted` 600; the name as H4, one level under its group; the competition line 500; the note in `--text-muted` 16px; at the bottom a link with a play icon (video) or a picture icon (poster), `--color-primary` 700, 44px tall; it is the card's one link and also covers the picture (owner, 2026-12-12). The card without a picture shows the flag and the logo with its label on `--bg-muted`, as the old site did.
- **Video card** *(by analogy with the achievement card)*: the same card with the picture, the play button, a small chip on the bottom start corner for the view count or tag, and the title as a 15px / 600 heading (14px from 1101px, where the cards are narrow; owner, 2026-12-13, fourth round), start-aligned and wrapped naturally: one line wherever it fits, otherwise two. Between 1101px and 1224px in Bengali or 1269px in English a few titles still take three lines at 14px. The whole card is one link that opens YouTube in a new tab.
- **Receptions card** (press; owner, 2026-12-13, fourth round): start-aligned with its bullets; from 1101px the three cards of the row are one height. Its list is the largest of 14 to 17px that keeps it no taller than the video cards (owner, 2026-12-13, sixth round; measured): Bengali 14px from 1223px; English 14px from 1223px and 15px from 1295px; Arabic 14px from 1167px and 15px from 1247px to 1279px; 16 and 17px never fit. The space left is shared evenly between the four points. Below those widths even 14px is taller, so the three cards stretch to its height.
- **Social cards** (owner, 2026-12-13): as on the old site, a solid card per channel, `--brand-youtube`, `--brand-facebook` and `--bg-dark` for the partner channel, no gradient; a 46px white brand icon at the start, the title 19px / 700 and the line in white, start-aligned. Hover darkens the card slightly and underlines the title.
- **Play button** (owner, 2026-12-12): on every picture that opens a YouTube video (media, sermons, press reports, achievement cards with a video), a centered round 56px button in `--color-video` with a white filled triangle, as on the old site. On phones the four video filter pills are smaller (13px, 44px tall) in two centered rows; below 360px a long label may take two lines inside its pill.
- **Department card** (owner, 2026-12-12): four cards as the old site has them: `--bg-surface`, `--radius-card`, the 1px outline and a 4px lime line along the top; a 56px `--bg-dark` tile with `--radius-field` holding the old site's line icon for that department (28px, lime); the number large (§4's largest size) and faint (`--text-heading` at 8%) in the top far corner; the title as H3; the description in `--text-muted`; the phone links at the bottom of the card, on one line where they fit. Four columns from 1101px, two from 761px, stacked on phones; icon, title, text and phone links start-aligned at every width (owner, 2026-12-13).
- **Flip card** for the five principles (owner, 2026-12-12). Front: only the number, 72px / 700 `--color-primary`, centered on `--bg-surface` with the 1px outline and `--radius-card`. Back: `--bg-dark`, the title (19px / 700) and the description in white. Hover and keyboard focus turn the card over (§9) and it turns back when they leave. Where it turns, a 20px turn-over line icon (`rotate-3d`, `--text-muted`) sits in the front's top end corner as the hint, hidden from screen readers, no words (owner, 2026-12-12). From 1101px five in one row, all one height; from 761px 3 + 2. No JavaScript: the card is focusable and named by its title; both faces are always in the page, so screen readers read the number, the title and the description. Where the device has no hover (touch), on phones (≤ 760px) and with reduced motion there is no flip: each card is a feature card with the number (22px / 700 `--color-primary`), the title and the description together.
- **Feature card** *(by analogy)* for the About cards, mission and vision, the leaders (on phones a plain list instead: the name 700 over the role in `--text-muted`, a 1px `--border` line between; owner, 2026-12-12), the state receptions: `--bg-surface` (or `--bg-page` on a surface band), `--radius-card`, 1px outline, padding 24px, a 24px line icon in `--color-primary` where the old site had a symbol, title 19px / 700, text `--text-muted`. Never an icon inside a colored tile.
- **Block titles** (owner, 2026-12-13, fourth round): the leaders title and the sermons title are the H2 size from 761px, like every section heading; on phones they keep their sizes. **Leaders title** (owner, 2026-12-13): the block title with its 24px icon stays on one line from 375px; on phones its text is as large as fits, `clamp(14px, (100vw − 46px) / (k + 1), 24px)`, k its measured width per 1px of font size; its icon is 1em, as large as the title's text at every width (owner, 2026-12-13, fifth round).
- **Founder** (owner, 2026-12-12): two columns from 1101px (5 : 7, 64px apart). Left: the photo (`--radius-card`; in dark mode the 1px `--border` outline, never dimmed, never sticky), the quote directly under it (a 4px lime line at the start, 18px / 500 `--text-heading`), then the biography under the quote, all at the photo's width. Right, in this order: the section label, the name (H2), the four role lines (each with its 20px line icon; the fourth holds the phone and email links), centered. On phones each role line is a centered block (owner, 2026-12-12, second round): the icon on top, the role, then the institution, the line split at its dash and the dash not shown; the fourth block: the icon, the label, the phone number followed by " ·", then the email on its own line, the three outline link buttons, the book card. On phones the order is the photo, the quote, the biography, then the right column. The same on `/`, `/en` and `/ar`. The sermons (four video cards) follow below both columns.
- **Buttons on phones** (owner, 2026-12-12): the contact form's "WhatsApp-এ বার্তা পাঠান" is full width; the founder's three link buttons stack, one per row, full width.
- **Chip link** *(by analogy)* for the playlist names and the press names: pill, 44px tall, `--bg-muted`, `--text-body` 500; a link chip turns `--color-primary` on hover. A press name that has no link is plain text in a smaller pill (40px tall, 14px sides; on phones 32px, 10px sides, 14px text): all nine in one centered row where they fit, otherwise centered rows (owner, 2026-12-12).
- **Playlist button** (international achievements; owner, 2026-12-12, second round): the outline button, centered. On phones one line: 8px sides, a 4px gap, a 14px icon, and its text as large as fits, `clamp(12px, (100vw − 68px) / k, the normal size)`, k its measured width per 1px of font size. 12px is allowed for this button only. Below 373px in Bengali and 362px in English even 12px does not fit one line, so there the label wraps.
- **News strip** *(by analogy)*: one line on `--bg-surface` below the world-stage and results block: a lime label pill, then the five items. On phones the strip is a thin single line with only the moving text and the pause button; the label (14px) sits centered on the strip's top border, overlapping it (owner, 2026-12-13). It moves only if the visitor has not asked for reduced motion, pauses on hover and focus, and has a pause button; with reduced motion it is a plain list.
- **Photo tile and lightbox** *(by analogy)*: the old site's layout (owner, 2026-12-12): from 1101px four columns, 16px apart; the first row two large pictures (two columns each, 16:9), then rows of four (4:3); from 761px two columns, the large ones full width; on phones one column, every picture 4:3. Pictures at `--radius-card`, `object-fit: cover`. The caption sits over the very bottom of the picture on a short dark scrim (owner, 2026-12-13, fourth round): no taller than the caption plus a 24px fade, transparent at its top, `--bg-dark` at 75% where the text begins and 80% at the bottom; no blur and no tint on the rest of the picture. The title 15px / 700 and the line 14px, both white, start-aligned: 5.47:1 at the top of the title over a white picture, more below. Each tile's `sizes` is the picture's drawn width: a picture wider than its tile's shape (4:3, or 16:9 for a wide tile) is drawn at the tile's height and cropped, so its width is the tile's width × (picture ratio / tile ratio). The gallery's lead line is two balanced lines from 761px (at most 704px wide). On the Bengali page, from 1101px, the titles of two tiles ("মালয়েশিয়া বিশ্বজয়ী হাফেজ হিরার সংবর্ধনা", "মারকাযু ফয়জিল কুরআনের মঞ্চে বরেণ্য আলেম") are as large as fits one line in their tile, 13px to 15px (owner, 2026-12-13, fifth round); each tile is a size container for that. Quality 90 here and in the lightbox; no picture is shown larger than its file. No zoom on hover; the outline turns 2px `--color-primary`. A tile opens the lightbox: a `<dialog>` with `--shadow-raised`, previous / next / close buttons of 44px with labels, arrow keys (mirrored in right to left) and Escape, a click on the backdrop closes it, focus returned to the tile on close. The large pictures are inside the closed dialog and load only when it opens.
- **Accordion** *(by analogy)* for the FAQ and the syllabus: native `<details>` in a `--bg-surface` box with the 1px outline and `--radius-card`; 600, with a chevron that turns (at once, no animation); 1px `--border` line between items. They start as on the old page: the syllabus open, the first question open (owner, 2026-12-12). The syllabus summary is 56px tall. The FAQ (owner, 2026-12-13, fifth round): start-aligned, each item only as tall as its content, the first open. Below 768px one box with dividing lines, the question 16px / 600, the answer 15px `--text-muted`, with the chevron. From 768px the old site's style: each question its own card (`--bg-surface`, the 1px outline, `--radius-field`, 16px 22px padding), 12px apart, the list centered and at most 860px wide; the question 17px / 700 with a plus that becomes a minus when open; a dashed `--border` line between question and answer; the answer 16px `--text-muted`.
- **Admission band** (owner, 2026-12-12): the old site's structure, all inside `--bg-dark`, without the rings (§8). Two columns from 1101px (1.25 : 1). Left: the label in lime, H2 white, the text `--text-inverse-muted`, the lime primary button "ভর্তি আবেদন" and the outline-light button with the hero's own words, to the syllabus; then the documents and the directions as panels on the band (white at 10%, a 4px lime line at the start, `--radius-field`). Right: the phone card on `--bg-surface` with `--radius-card` and `--shadow-raised`, the rows of department phones and the WhatsApp button (outline, full width). Below them, still in the band, the syllabus panel (1px `rgba(255,255,255,.18)` outline, `--radius-card`) with its show / hide control in lime and the twelve classes as small panels (white at 10%) in three columns from 1101px, two from 761px, one on phones. Fourth round (owner, 2026-12-13, fourth round): the label, heading, text and the two buttons on top, centered across the band; below them two columns that start at the same height, the documents box with the directions box under it on the start side, the department contact card on the far side; the syllabus panel below both. Below 1101px one column: the header, the contact card, the documents, the directions. On phones the documents and directions boxes are start-aligned, the documents list with its lime bullets; the contact card stays centered.
- **Map** (owner, 2026-12-13): the old Google Maps frame with a 4px border and `--radius-card`, in `--color-action`: the brand green in light mode, lime in dark mode.
- **Contact form** (owner, 2026-12-12): name and mobile side by side from 761px, the message below; the old placeholders are visible labels above the fields (600, `--text-heading`), and each field also has a placeholder in `--text-muted` (the new words of `docs/11-HOMEPAGE.md` §6; the mobile one left to right on `/ar`); a placeholder is never a field's only label; fields as in Forms below; the primary button (full width on phones); the thank-you line in `--success` below it. It sends nothing to the site: it opens WhatsApp in a new tab, and without JavaScript the form itself goes to WhatsApp with the message. Fields are trimmed first, so spaces alone count as empty; the mobile number takes Latin or Bengali digits, `+`, `-` and spaces; the browser gives its own messages. The thank-you line shows and the form empties only when the WhatsApp tab opened; where a pop-up is blocked the page itself goes to WhatsApp.
- **Sub-pages** (`/pledges`, `/terms`, `/privacy`, later `/apply` and `/status`): the header without the language button (its links lead to the home page's sections) and the footer; the text in the 760px reading column; H1, then H2 per section. A `{{TODO}}` marker in a preview is shown as it is, on `--warning-bg` in `--warning`.
- **Footer:** `--bg-dark`: the name, tagline and founding year; quick links; contact lines; four social links; the copyright line. Below a 1px `rgba(255,255,255,.18)` line, the bottom row (owner, 2026-12-12): from 1101px one line: the copyright, the four page links (`docs/11-HOMEPAGE.md` §6) inside one outline with thin dividers, then "অ্যাডমিন লগইন" and "উপরে যান" as pills. Every outline is 1.5px `rgba(255,255,255,.55)` (4.5:1 on the band); every target 44px. On phones (≤ 760px) everything is centered; the four social links are outlined pills in two rows of two equal pills (in one row their text would go below 13px); the copyright is 13px, on one line where it fits, otherwise broken before its last phrase, the "·" going down with it; under it the four page links in their outline (wrapping inside it where the screen is too narrow), then "অ্যাডমিন লগইন" and "উপরে যান", their outer edges exactly on the left and right edges of the outlined box above them (owner, 2026-12-12, second round). On phones the footer is centered; from 761px its columns are start-aligned, two columns, three from 1024px (owner, 2026-12-13, fifth round); the bottom bar is centered at every width. On phones (owner, 2026-12-13) the bottom row's text is as large as fits: the copyright on one line from 375px (`clamp(11px, (100vw − 34px) / k, 13px)`) and the four links on one line at every width from 320px, never wrapped (owner, 2026-12-13, sixth round): their text as large as fits the bottom row's own width, `clamp(8px, (100cqi − 28px) / (k + 3.6), 14px)`, with 0.6em of space each side of a divider, so the spacing shrinks with the text; the box and the two pills are 44px tall with 13px between the outline and the text on all four sides.

**Forms and admin** (unchanged in structure from version 1; new tokens)

- **Form fields:** label above the field, 15px / 500. Field 48px tall, 1px `--field-border`, `--radius-field`, `--bg-surface`. Required mark `*` in `--error` plus the word in the label's `aria-required`. Hint below in `--text-muted`. Error: border `--error`, message below with an icon, `aria-describedby`. A bilingual label shows the Arabic word small and muted at the end of the line (`content/form.json` → `label_ar`, Amiri), `aria-hidden`.
- **Form sections:** a card per section (`--radius-card`); its title bar is `--bg-muted` with the lime bar before the Bengali title and the Arabic title at the other end in `--color-primary` (Amiri).
- **Status badge:** icon + Bengali label, state text color on its state background, pill, 13px / 600. Mapping: pending → info (clock), exam_scheduled → warning (calendar), passed → success (check), failed → error (x), absent → error (user-x), admitted → success filled `--color-action` with `--on-action` (badge-check), cancelled → muted text on `--bg-muted` (ban). `exam_done` (shown on `/status` while the exam is over and the result is not yet published) → info (hourglass). Where a family reads the result (`/status` and the result sheet), failed and absent are neutral: muted text on `--bg-muted`, the same icon (x, user-x) and label. In the admin, failed and absent stay error.
- **Tables (admin):** header `--bg-muted` 13px / 600, rows 56px, row hover `--bg-muted`, selected row a 3px `--color-primary` line at the start. On phones a row becomes a card. A sticky bulk-action bar appears at the bottom when rows are selected.
- **Stat tile:** label 14px muted, number 32px / 700 `--text-heading` tabular, one line of change text with an arrow icon (never color alone). No icon tile above it.
- **Dialogs and sheets:** `--bg-surface`, `--radius-card`, close button 44×44 with a label for screen readers; focus trapped; Escape closes.
- **Toasts:** bottom-right on desktop, top on phones; success, error, info.
- **Empty states:** one line saying what is missing and one action. No illustration.
- **Steps** (the admission steps at the top of `/apply`): a real sequence, so numbered: the numeral in a `--color-selected` circle with `--on-selected` text.

## 8. Motifs (where and how much)

Three devices, all taken from the logo. Nothing else decorative.

1. **The dark band** (`--bg-dark`): hero, admission band, footer, admin sidebar. Flat color; no gradient, no pattern.
2. **The rings and the crescent arc:** three thin concentric rings (1px, white at 22%, 14% and 8%), a lime arc on the middle ring (9px, round ends, about 120° on the lower left) and a cyan arc on the outer ring (3px, about 90° on the upper right, ending in a 12px dot). Inline SVG, `aria-hidden`, never animated. Two uses only: behind the hero logo and behind the admin sign-in card. The admission band has no rings since 2026-12-12: its phone card sits where they were (owner). Exact geometry: `docs/handoff/design-sample/home-bn-light.html`.
   - **Right to left (owner, 2026-12-11 and 2026-12-12).** The hero rings (logo and sign-in card) are **never mirrored**, like the logo: on `/ar` the lime arc stays lower left and the cyan arc upper right. The admission band's rings **are mirrored**: they stay at the far end (the left edge on `/ar`), and the mirror turns the lime arc to face the text, so it shows whole, a mirror image of the Bengali page.
   - **Admission band:** no rings (owner, 2026-12-12; the sample's lighter version at the band's far end collided with the phone card).
3. **The lime bar:** 28×4px, fully rounded, before every section label (lime on every background).

Removed from version 1, never to return: the mihrab arch, the gold double frame, the eight-point star pattern, gold. No arches, domes, minarets, lanterns or clip-art.

Photographs: the home page shows the madrasa's own photographs and video pictures from `public/images/home/` (winners, events, the founder, the campus) because they are its content. They are never used as backgrounds, never cropped into shapes other than a rounded rectangle or the logo's circle, and no other photograph, stock image or generated image is added. The admission form, status page, emails and the admin carry no photographs except the applicant's own.

Calligraphy: only the logo and the Arabic lines of `content/site.json`.

## 9. Motion

- Motion answers an action: menu sheet, dialog and lightbox open, accordion, tab and filter change, toast, row selection, theme switch (150–200ms, ease-out). The language list opens and closes without motion. Admin charts draw once on first view (300ms).
- The principles' flip cards (§7) turn over on hover and keyboard focus: `rotateY`, 500ms, ease-in-out, CSS only; never on touch screens or phones.
- Two motions run by themselves: the news strip (§7), with its pause button; and the two hero cards (§7; owner, 2026-12-12). Each card fades and rises in once after load (500ms, the second 150ms after the first), then floats gently once, about 5px over 5s, the second down while the first goes up, and rests: nothing moves by itself for more than 5 seconds (WCAG 2.2.2; owner, 2026-12-12). While the pointer is over the logo column (devices that hover) they float again, and when it leaves they stop where they are, without a jump. On phones (≤ 760px) the cards have the entrance only. CSS only.
- **The scroll entrance** (owner, 2026-12-13, reversing the earlier rule; as on the old site): the section heads and the blocks the old site marked `.reveal` fade in and rise 24px when a tenth of them enters the screen, once (600ms, ease-out; opacity and transform only, so nothing shifts the layout). Cards side by side (principles, departments, gallery tiles, the press's video cards and receptions card, the sermons' cards, leaders) that arrive together come one after another, 70ms apart, the last no later than 400ms after the first. Not the hero, the header, the news strip, the world-stage panel, the board results or the footer, and nothing on the first screen at load starts hidden. Content is visible by default: it is hidden only after the script has run, so without JavaScript everything shows. No parallax, no animated counters, no auto-playing sliders. No other floating element.
- `prefers-reduced-motion: reduce` turns all of it off: the news strip is a plain list, the hero cards are still, the scroll entrance does not run (everything visible), the principles show all their words without turning.

## 10. Charts (admin dashboard)

Built with Recharts through the shadcn `chart` component. Rules:

- **Fixed series colors, assigned by meaning, never by position in a list.** A filter that hides a series must not repaint the others.

| Series | Light | Dark |
|---|---|---|
| Applications (total) | `#257DE0` | `#338CED` |
| Absent | `#F47230` | `#E76624` |
| Passed | `#00B894` | `#00A888` |
| Exam scheduled | `#F2A600` | `#D28E05` |
| Failed | `#EE7FAC` | `#E24D8B` |
| Admitted | `#008A17` | `#0AAC23` |
| Pending | `#6A4CE2` | `#9887EF` |
| Cancelled | `#EC4647` | `#EB6263` |

  This is a validated eight-color categorical set (adjacent pairs separated for color-blind readers in both modes; re-validated on 2026-12-11 against the version 2 surfaces `#FFFFFF` and `#0C2C39`). Four light-mode colors are below 3:1 against white, so a chart always has visible labels or the table view. Keep the order above in every legend and stack.
- One y-axis per chart. Never a dual axis. Two measures of different scale → two charts.
- Bars: 4px rounded top, 2px gap between adjacent bars and between stacked segments. Lines 2px. Grid lines `--border`, axis text 13px `--text-muted`, Bengali digits on the axes.
- Every chart has a title that says what it shows, a legend when there are two or more series, a tooltip on hover and focus, and a "টেবিল আকারে দেখুন" (view as table) toggle with the same numbers.
- Text in a chart wears text tokens, never the series color.
- Forms: weekly applications → bars over time; by department → grouped bars (exam taken, passed, failed, absent); by status → one horizontal stacked bar with a legend (not a pie); by home division → horizontal bars sorted by count; the funnel (applied → scheduled → examined → passed → admitted) → horizontal bars with the count and the share of the first step.

## 11. Accessibility

Skip-to-content link, visible keyboard focus, a label on every field, error messages tied to their fields, color contrast at WCAG AA in both modes, reduced-motion support, real `<button>` and `<a>` elements, semantic headings (one H1 a page), the right `lang` and `dir` on every page and on every run of another language inside it, tap targets at least 44×44px on phones, `alt` text from the old site's own words on every content picture (`alt=""` on flags beside a country name). Never disable browser zoom.

**Don't:** arches, domes or minarets; gold; gradients as backgrounds or on text (the gallery caption's short scrim is the one exception, §7); a colored word inside a heading; emoji as icons (the old site's emoji are replaced by line icons, `docs/11-HOMEPAGE.md` §4); icons in colored tiles (except the four department tiles, §7; owner, 2026-12-12); identical shadowed cards everywhere; auto-playing sliders or carousels; countdown timers; animated counters; tiny grey text; decoration that is not one of the three devices in section 8.
