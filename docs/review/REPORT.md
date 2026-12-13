# Overnight queue report (started 2026-12-13)

One entry per item, in queue order. Branches are stacked: each starts from the previous item's branch, and each draft pull request has that branch as its base. Nothing is merged; nothing reached production. New words are in `STRINGS.md`, choices taken without the owner in `DECISIONS.md`.

## Item 1 · Search visibility

Branch `seo/home-search` (from `phase-3/admission-form`); draft pull request: see the PR line below.

**Built**
- a. "(MFQI)" after the madrasa's name in the three titles and three descriptions; the English and Arabic descriptions now begin with the name and "(MFQI)". The six strings and their lengths are in `STRINGS.md`; "(MFQI)" ends by character 43 in every title, so no reordering was needed. The content source test now checks the exact new form (the old words plus the name and "(MFQI)"), not a looser one.
- b. One JSON-LD block on `/`, `/en` and `/ar`, in the server-rendered HTML (`src/lib/structured-data.ts`, rendered by `home-page.tsx`): a WebSite (name in the page's language, alternateName "MFQI" and the other two names, url, inLanguage) and an EducationalOrganization (name, alternateName, url, logo and image absolute, foundingDate 2014, postal address with postal code 1216 and country BD, geo 23.7900004 / 90.3424628, the map link, the three phone numbers and the email the page shows, sameAs with the madrasa's Facebook page and Al Fayez Media's Facebook and YouTube). Every value is read from content; nothing is typed into the code. No JavaScript added (the home pages' first-load JavaScript is unchanged to the byte, 151,558 bytes brotli).
- Tests: `tests/unit/structured-data.test.ts` (5 tests: both nodes, names, absolute https addresses, the facts); `scripts/check-seo.ts` (`npm run check:seo`, now a CI step after `check:share`) checks the built pages: exactly one JSON-LD block on each home page, that it parses, that url, logo and image are absolute https; one H1; canonical and hreflang; no noindex on any public page.
- e. The owner's steps in `docs/08-SETUP.md` → "Search": the Netlify redirect of `mfqi.netlify.app` to `https://mfqi.org` (a `_redirects` file), and the website field on Google Maps, the two Facebook pages and the YouTube channel.

**c. Checked (nothing was broken, nothing changed)**
- One H1 on each home page, and it is the madrasa's name: "মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা", "Markazu Faizil Quran Al-Islami Dhaka", "مركز فيض القرآن الإسلامي دكا". The other public pages have one H1 each.
- Canonical: absolute on every public page (`https://mfqi.org`, `/en`, `/ar`, `/apply`, `/pledges`, `/terms`, `/privacy`). hreflang bn, en, ar and x-default on the three home pages and in the sitemap.
- robots.txt: allows everything except `/admin`, `/api`, `/dev`; names `https://mfqi.org/sitemap.xml`.
- sitemap.xml: `/`, `/en`, `/ar` (with alternates), `/apply` (already there since Phase 3), `/pledges`, `/terms`, `/privacy`. `/apply/success` is not listed and is noindex, as intended.
- Icons: `icon.png` 64x64 and `apple-icon.png` 180x180, linked from every page. Not broken; Google recommends a multiple of 48px for the favicon in results, and 64px is accepted.
- No noindex on any public page in a production build.

**d.** "MFQI" is in no visible text and none was added; two possible places are in `DECISIONS.md` (D1-6).

**Checks**: lint and typecheck clean; unit and component tests 706/706; database tests 232/232; build static; `check:share` and `check:seo` pass on a build with the Production address; perf:js `/`, `/en`, `/ar` 148.0 / 150 KiB each (unchanged). No end-to-end test was needed beyond `check:seo` (no interaction added).

**Decisions**: D1-1 to D1-6 in `DECISIONS.md`.

**New strings**: the six titles and descriptions in `STRINGS.md`.

**Owner's steps**: `docs/08-SETUP.md` → "Search".

**Not proven here**: how Google shows the result (name, logo, sitelinks) is Google's choice and takes days after indexing; the Rich Results Test can be run only against the live address (owner's step 3).
