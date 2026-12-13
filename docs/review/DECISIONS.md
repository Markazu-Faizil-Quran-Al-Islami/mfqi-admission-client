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
