# DESIGN.md — মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা · Admission system

> **Brand source:** the madrasa's paper admission form (`docs/handoff/admission-form.png`): a deep band with gold Arabic calligraphy, gold rules, and Arabic beside every Bengali label. The owner asked for a best-fit color (not too light), light and dark mode, an Islamic feel with calligraphy, and a plain, official Bengali font (his brief, 2026-12-10).
> **Not from the madrasa:** the exact color values below. They are proposed here and wait for the owner's approval (`docs/10-OPEN-ITEMS.md`, D-4). The logo file has not been supplied yet.
> All values live once as theme tokens in `src/app/globals.css`. Components use the tokens, never raw values.

## 1. Brand in one line

A printed mushaf cover turned into an interface: deep green bands, thin gold lines, calm pale-green pages. Official and quiet, never playful.

## 2. Logo

| File | Use |
|---|---|
| `public/images/brand/logo.png` | `{{TODO}}` Header logo (the round emblem of the paper form). Not supplied yet |
| `public/images/brand/logo-white.png` | `{{TODO}}` For the dark green band, if the madrasa has one |
| `src/app/icon.png`, `src/app/apple-icon.png` | Browser tab icon and home-screen icon, made from the logo once it arrives |

Rules:

- Until the logo arrives, the header shows the madrasa's name as text (Arabic line above the Bengali line). **Do not draw, trace or generate a stand-in logo.**
- When it arrives: through `next/image`, 48px tall in the header (40px on phones), `alt` = the Bengali name, linking to `/`. Never stretch, recolor, rotate or crop it.

## 3. Colors

Every token has a light and a dark value. Dark mode is chosen, not inverted.

### Brand and surfaces

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg-page` | `#EEF2EE` | `#0B1614` | Page background |
| `--bg-surface` | `#FFFFFF` | `#12211D` | Cards, form, tables, dialogs |
| `--bg-muted` | `#E2E9E4` | `#1A2D28` | Table header, section title bar, icon tile, hover row |
| `--bg-dark` | `#0A2F28` | `#081210` | The dark band: public header and hero, admin sidebar, footer |
| `--color-primary` | `#0B5D4B` | `#3FB594` | Primary button, links, active menu item, focus ring, selected states |
| `--color-primary-hover` | `#094A3C` | `#58C4A5` | Hover of the above |
| `--on-primary` | `#FFFFFF` | `#06211A` | Text and icons on `--color-primary` |
| `--color-accent` | `#A9782A` | `#D9B25A` | Gold: thin rules, the ornamental frame, small markers. Decoration only |
| `--color-accent-soft` | `#E9CF8B` | `#E9CF8B` | Gold on `--bg-dark`: Arabic calligraphy, frame lines |
| `--accent-text` | `#7A5510` | `#D9B25A` | The only gold allowed for text on light surfaces |

### Text and lines

| Token | Light | Dark | Use |
|---|---|---|---|
| `--text-heading` | `#14261F` | `#EEF4F0` | Headings |
| `--text-body` | `#2B3F38` | `#D3DED8` | Paragraphs, table cells, field values |
| `--text-muted` | `#55675F` | `#9DB0A8` | Hints, secondary labels, timestamps |
| `--text-inverse` | `#FFFFFF` | `#FFFFFF` | Text on `--bg-dark` |
| `--text-inverse-muted` | `#C9D9D2` | `#B4C6BE` | Secondary text on `--bg-dark` |
| `--border` | `#CBD6CF` | `#2A403A` | Card borders and dividers (decorative) |
| `--field-border` | `#6B7C74` | `#7F958C` | Border of inputs, selects, checkboxes |
| `--focus` | `#0B5D4B` | `#58C4A5` | Focus ring: 3px solid, 2px offset. On `--bg-dark` the ring is `#FFFFFF` |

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
| `#2B3F38` on `#FFFFFF` / on `#EEF2EE` | 11.2 / 9.9 | Body text anywhere |
| `#55675F` on `#FFFFFF` / `#EEF2EE` / `#E2E9E4` | 6.0 / 5.3 / 4.9 | Muted text is fine on all three surfaces |
| `#FFFFFF` on `#0B5D4B` | 7.8 | Primary button |
| `#0B5D4B` on `#EEF2EE` | 6.9 | Links on the page background |
| `#A9782A` on `#FFFFFF` | 3.9 | **Gold is never text and never a thin icon on a light surface.** Lines and ornaments only; for gold text use `--accent-text` (6.7) |
| `#E9CF8B` on `#0A2F28` | 9.5 | Gold calligraphy on the dark band |
| `#C9D9D2` on `#0A2F28` | 9.9 | Secondary text on the dark band |
| `#6B7C74` on `#FFFFFF` | 4.4 | Field borders (3:1 needed) |
| `#CBD6CF` on `#FFFFFF` | 1.5 | Decorative borders only; never the only boundary of a form field |
| State text on its own background | 5.3 to 6.5 | Fine at 14px and above |
| Dark: `#D3DED8` on `#12211D` | 12.1 | Body text |
| Dark: `#9DB0A8` on `#12211D` | 7.3 | Muted text |
| Dark: `#06211A` on `#3FB594` | 6.7 | Primary button in dark mode has **dark** text |
| Dark: state text on `#12211D` | 7.3 to 9.0 | Fine |
| Dark: state text on its own background | 6.9 to 7.8 | Fine |
| Dark: `#E9CF8B` on `#081210` | 12.5 | Gold calligraphy on the dark band |

No gradients on text. No purple, no blue-to-purple, no neon. No colors outside this file except the chart series in section 10.

## 4. Typography

- **Headings:** Noto Serif Bengali 600/700. **Text, forms and the whole admin:** Noto Sans Bengali 400/500/600. **Arabic:** Amiri 400/700, always with `dir="rtl"` and `lang="ar"`. All three through `next/font/google` (self-hosted at build, no request to Google at runtime), `display: swap`, subsets `bengali` + `latin` (Amiri: `arabic`). No other families. These were chosen because the owner asked for a plain, easy-to-read font used in official work; do not swap in a display or handwriting face.
- Bengali needs more line height than Latin: body 16px / 1.75 (17px on desktop), small text 14px / 1.6, never below 13px. Never set `letter-spacing` on Bengali or Arabic. Never use `text-transform`.
- H1 `clamp(28px, 4vw, 44px)` / 1.35. H2 `clamp(22px, 2.8vw, 30px)` / 1.4. H3 19px / 1.5. Admin page title 24px / 1.4. Headings in `--text-heading`.
- Arabic lines are larger than the Bengali beside them (1.25×) because Amiri looks small at the same size; line height 1.8.
- Numbers in tables and stat tiles: `font-variant-numeric: tabular-nums`. Bengali digits for people (`toBn`), Latin for registration numbers and emails.
- Links inside paragraphs are `--color-primary` and underlined.

## 5. Layout and spacing

- Spacing scale (px): 4, 8, 12, 16, 24, 32, 48, 64, 96. Nothing in between. The scale governs the gaps and padding between elements; component dimensions written in §7 (button padding 10px 20px, field 48px, table row 56px, and so on) stand as written.
- Public site: max content width 1120px, side padding 24px (16px on phones). Form and reading column 760px. Section spacing 64px (48px on phones).
- Admin: sidebar 264px on `--bg-dark` (a sheet on phones and tablets ≤ 1080px), top bar 64px, content max width 1440px with 24px padding (16px on phones).
- Breakpoints: tablet ≤ 1080px, phone ≤ 760px.

## 6. Radius and shadow

| Token | Value | Use |
|---|---|---|
| `--radius-sm` | 6px | Buttons, inputs, badges |
| `--radius` | 10px | Cards, dialogs, tables |
| `--radius-arch` | `999px 999px 0 0` | The mihrab arch only (section 8) |
| `--shadow` | `0 1px 2px rgba(10,47,40,.06), 0 6px 18px rgba(10,47,40,.07)` | Cards, sticky bars, dialogs. In dark mode: none; a 1px `--border` instead |

## 7. Components

**Buttons** — min height 44px (48px on phones), padding 10px 20px, 15px/600, `--radius-sm`. One primary button per section.

| Variant | Look | Hover |
|---|---|---|
| Primary | `--color-primary`, text `--on-primary` | `--color-primary-hover` |
| Outline | `--bg-surface`, 1px border and text `--color-primary` | background `--bg-muted` |
| Outline-light (on `--bg-dark`) | transparent, 1px border `--color-accent-soft`, white text | `rgba(255,255,255,.10)` |
| Ghost (admin tables, icon buttons) | no box, text `--text-body` | background `--bg-muted` |
| Danger | `--error` text and border; filled `--error` only inside a confirm dialog | `--error-bg` |

Disabled: 50% opacity, no hover. **Loading: a `<Spinner />` before the label, the label stays, the button is disabled; every async button has this state.** Screen readers hear the pending words (the form's submit button: `content/form.json` → `submit_pending`) from a status region beside the button; they are never shown.

**Other parts**

- **Form fields:** label above the field, 15px/500. Field 48px tall, 1px `--field-border`, `--radius-sm`, `--bg-surface`. Required mark `*` in `--error` plus the word in the label's `aria-required`. Hint below in `--text-muted`. Error: border `--error`, message below with an icon, `aria-describedby`. A bilingual label shows the Arabic word small and muted on the right (`content/form.json` → `label_ar`), `aria-hidden`.
- **Form sections:** a card per section; its title bar is `--bg-muted` with a 3px `--color-primary` line on the left and the Arabic title on the right in `--accent-text`.
- **Status badge:** icon + Bengali label, state text color on its state background, `--radius-sm`, 13px/600. Mapping: pending → info (clock), exam_scheduled → warning (calendar), passed → success (check), failed → error (x), absent → error (user-x), admitted → success filled `--color-primary` with `--on-primary` (badge-check), cancelled → muted grey text on `--bg-muted` (ban). `exam_done` (shown on `/status` while the exam is over and the result is not yet published) → info (hourglass). Where a family reads the result (`/status` and the result sheet), failed is neutral: muted text on `--bg-muted`, the same x icon and label. In the admin, failed and absent stay error.
- **Tables (admin):** header `--bg-muted` 13px/600, rows 56px, row hover `--bg-muted`, selected row a 3px `--color-primary` line on the left. On phones a row becomes a card. A sticky bulk-action bar appears at the bottom when rows are selected.
- **Stat tile:** label 14px muted, number 32px/700 `--text-heading` tabular, one line of change text with an arrow icon (never color alone). No icon tile above it.
- **Dialogs and sheets:** `--bg-surface`, `--radius`, close button 44×44 with a visible label for screen readers; focus trapped; Escape closes.
- **Toasts:** bottom-right on desktop, top on phones; success, error, info.
- **Empty states:** one line saying what is missing and one action. No illustration.
- **Steps (home page):** a real sequence, so numbered: Bengali numeral in a `--color-primary` circle with `--on-primary` text.

## 8. Islamic motifs (where and how much)

Three devices, each with one job. Nothing else decorative.

1. **The dark band** (`--bg-dark`): public header + hero, admin sidebar, footer. The hero carries the madrasa's Arabic name in Amiri, `--color-accent-soft`, above the Bengali heading, inside a thin gold double-line frame (1px + 1px, 4px apart) echoing the frame of the paper form.
2. **The mihrab arch** (`--radius-arch`): one use on the public site (the hero's frame or the success panel) and one in the admin (the sign-in card). Not on cards in general. It reads as a niche: a semicircle on straight sides, taller than wide (at least 3:4), with the content below the curve.
3. **The eight-point star pattern**: an inline SVG `<pattern>` (two overlapped squares), stroke `--color-accent-soft` at 8% opacity, on `--bg-dark` only. Never behind text on light surfaces, never animated.

Calligraphy: only the Arabic lines in `content/site.json`. Arabic section titles from `content/form.json` sit beside the Bengali title, as on the paper form. No clip-art mosques, crescents, lanterns or photos of people.

## 9. Motion

- Motion answers an action: dialog open, sheet slide, toast, accordion, row selection, theme switch (150–200ms, ease-out). Admin charts draw once on first view (300ms).
- No entrance animation on scroll, no parallax, no animated counters, no sliders.
- `prefers-reduced-motion: reduce` turns all of it off.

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

  This is a validated eight-color categorical set (adjacent pairs separated for color-blind readers in both modes). Keep the order above in every legend and stack.
- One y-axis per chart. Never a dual axis. Two measures of different scale → two charts.
- Bars: 4px rounded top, 2px gap between adjacent bars and between stacked segments. Lines 2px. Grid lines `--border`, axis text 13px `--text-muted`, Bengali digits on the axes.
- Every chart has a title that says what it shows, a legend when there are two or more series, a tooltip on hover and focus, and a "টেবিল আকারে দেখুন" (view as table) toggle with the same numbers.
- Text in a chart wears text tokens, never the series color.
- Forms: weekly applications → bars over time; by department → grouped bars (exam taken, passed, failed, absent); by status → one horizontal stacked bar with a legend (not a pie); by home division → horizontal bars sorted by count; the funnel (applied → scheduled → examined → passed → admitted) → horizontal bars with the count and the share of the first step.

## 11. Accessibility

Skip-to-content link, visible keyboard focus, a label on every field, error messages tied to their fields, color contrast at WCAG AA in both modes, reduced-motion support, real `<button>` elements, semantic headings, `lang="bn"` on the document and `lang="ar"` on Arabic, tap targets at least 44×44px on phones. Never disable browser zoom.

**Don't:** sliders or carousels; countdown timers; animated counters; gradient headlines; emoji as icons; tiny grey text; a stand-in logo; decoration that is not one of the three devices in section 8.
