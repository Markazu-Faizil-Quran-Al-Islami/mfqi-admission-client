# 00 · Performance (priority 1)

The owner's rule: everything loads fast, built the way a modern SaaS product is built. Most applicants open the site on an Android phone over mobile data; staff use the admin all day. Only the security rules (`06-SECURITY.md`) and the content rules (`03-CONTENT.md`) outrank speed.

## 1. Public site: static

- `src/app/(site)/layout.tsx` exports `ensureStatic = "navigation"` (Next.js 16, needs `cacheComponents: true`; see `node_modules/next/dist/docs/app/api-reference/file-conventions/route-segment-config/ensureStatic.md`). The build fails if a public page reads cookies, headers, search params or uncached data. Never remove or weaken that line.
- Text comes from `content/` through static JSON imports.
- The only database read on a public page is `getPublicConfig()`:

  ```ts
  // src/lib/public-config.ts (server-only)
  export async function getPublicConfig() {
    "use cache";
    cacheLife("max");
    cacheTag("public-config");
    // rpc public_config() with the secret key; falls back to content defaults
    // (registration closed, sample departments) when the Supabase variables are missing
  }
  ```

  It returns: registration open or closed, the closed message, the contact phones, the session label, the active departments and their classes. Every admin action that changes one of these calls `updateTag("public-config")`. The submit action never trusts this cache: `submit_application()` checks `registration_open` in the database itself.
- Search params on `/status` and `/apply/success` are read in a small client component (`useSearchParams` inside `<Suspense>`), so the pages stay static.
- Never add `no-store`, `private`, `cookies()`, `headers()` or `connection()` to a public page.

## 2. Admin: dynamic, streamed, never cached

- Everything under `/admin` is rendered per request and sent `Cache-Control: private, no-store`. Applicant data is never placed in a shared cache, a `"use cache"` function, `localStorage` or a service worker.
- The shell (sidebar, top bar) is the static part; each screen's data sits behind `<Suspense>` with a skeleton of the same shape, so navigation feels instant.
- Lists are paginated in the database (25 per page; 50 and 100 optional), filtered and sorted with the indexes in `05-DATABASE.md`. Never load every application into the browser. The dashboard numbers come from grouped queries (one per chart), not from row downloads.
- After a change, the Server Action calls `refresh()` so the current screen shows the new data.
- Charts (Recharts) are loaded with `next/dynamic` on the dashboard only. No chart code on any other route.
- No Redis or other cache server. If the list ever becomes slow, the first tools are an index and `explain analyze`, then ask the owner.

## 3. Fonts, images, scripts

- **Fonts:** four families through `next/font/google` only (`DESIGN.md` §4), `display: swap`, each loaded only by the routes that use it:
  - **Anek Bangla** (400, 500, 600, 700, as one variable file; subsets `bengali`, `latin`): every page, from the root layout, preloaded.
  - **Amiri** (400, 700; `arabic`): where Arabic lines or labels appear (the admission form's Arabic labels and section titles, the Arabic home page's headings), not preloaded. It is imported by the components that show those lines (`src/fonts/amiri.ts`), so other pages never load it.
  - **Aref Ruqaa** (700) and **Noto Naskh Arabic** (400, 500, 600, 700, one variable file; `arabic`): `/ar` only (`src/fonts/arabic-home.ts`), with Noto Naskh Arabic preloaded there and Aref Ruqaa not.
  - **Found and fixed on 2026-12-15:** until then this was not what shipped. The build merged every font's CSS into one chunk that every page loaded, so every page preloaded Noto Naskh Arabic (92 KiB), and a second, not-preloaded Anek Bangla declaration for `/ar` (same family, declared later, so it won) made every page download the Anek Bangla files twice (about 195 KiB). Now there is one Anek Bangla declaration for all pages (`/ar` preloads it too, as it already did). With that, the build groups the CSS differently: the Bengali and English pages load one stylesheet and preload only Anek Bangla; `/ar` loads two. Still left: `/apply` and `/status`, which use Amiri for the form's Arabic labels, get Amiri's CSS in one chunk with `/ar`'s fonts and so preload Noto Naskh Arabic. (`experimental.cssChunking: "graph"` separates them, but measured `/ar` at 2.6 s against 1.6 s without it, so it is not used.) `npm run check:fonts` (CI, after the build) fails if a page declares a font twice, a Bengali or English page preloads an Arabic font (except that known case on `/apply` and `/status`), or Amiri or Aref Ruqaa is preloaded.
  - The one Arabic word on the Bengali and English home pages ("العربية" in the language switch) uses the system's Arabic font; no web font is loaded for it.
  - No font files in `public/`; the TTF files in `assets/fonts/` are for PDFs only and are never sent to a browser. `tests/unit/design-tokens.test.ts` checks which file loads which family.
- **Images:** `next/image` with width, height and `sizes`. The home page shows the madrasa's own pictures (67 files, 116 times; `docs/11-HOMEPAGE.md` §8): every one with its real width, height and `sizes`, never sent wider than it is shown; only the hero logo is preloaded, everything below the fold is lazy. The admission pages and the admin show only the logo. Decoration (the rings and arcs) is inline SVG. Applicant photos in the admin are 96px thumbnails from a signed URL, lazy.
- **Scripts:** Server Components by default. `"use client"` only for: the admission form, the status checker, the theme switch, the home page parts of `docs/11-HOMEPAGE.md` §8 (the menu sheet, the tab and filter groups, the lightbox, the news strip's pause, the contact form), admin tables with selection, dialogs, charts. The platform comes first on the home page: `<details>` for the FAQ and the syllabus, `<dialog>` for the lightbox and the menu sheet, plain links for the language switch. Turnstile loads when the visitor first touches the form; its box is reserved so nothing shifts.
- The browser resizes the applicant's photo (max 600×750, JPEG, ≤ 300 KB) before upload, so a 6 MB phone photo never travels over mobile data.

## 4. Budget (Lighthouse, mobile, every public page)

| Measure | Budget |
|---|---|
| Performance score | ≥ 95 |
| Largest Contentful Paint | ≤ 2.0 s |
| Cumulative Layout Shift | ≤ 0.05 |
| Total Blocking Time | ≤ 150 ms |
| JavaScript on `/`, `/en`, `/ar` (first load, brotli) | ≤ 150 KiB each |
| JavaScript on the 21 other pages of the site (`/about` … `/contact`, `/en/…`, `/ar/…`; first load, brotli) | ≤ 150 KiB each (owner, 2026-12-15) |
| JavaScript on `/pledges`, `/terms`, `/privacy` (first load, brotli) | ≤ 150 KiB each (owner, 2026-12-12) |
| JavaScript on `/apply` (first load, brotli) | ≤ 190 KiB |
| JavaScript on `/status` (first load, brotli) | ≤ 190 KiB (**proposed** 2026-12-14, the same as `/apply`; awaiting the owner, D5-13) |

**JavaScript sizes are brotli, as Vercel serves them:** the scripts a page loads on first visit (not `noModule` polyfills, which modern browsers skip), each compressed with brotli quality 3. On 2026-12-11 that matched the bytes Vercel sent for the home page on registration.mfqi.org to within 3 bytes (145,910 computed, 145,913 served). Vercel's brotli is about the size of gzip, not maximum-quality brotli.

**Measured baseline (2026-12-11, Next.js 16.5.1, React 19.3.1):** a page with no client components sends **136.3 KiB** (139,611 bytes) of JavaScript: the framework's own runtime (React DOM and the router). The create-next-app starter page sends 142.3 KiB. The budget for `/` was 130 KB, written before this was measured; the owner set it to **150 KiB** on 2026-12-11. That leaves about 14 KiB above the framework for the home page's own code.

**After Phase 1 (2026-12-11):** a page with no client components of its own but the root layout (fonts and `next-themes`) sends **137.8 KiB** (141,095 bytes): 12.2 KiB are left for the home page's own code on `/`, `/en` and `/ar`. Fonts add no JavaScript. If a home page cannot fit, stop and report the measured size of each client component; the owner decides (`docs/11-HOMEPAGE.md` §8).

**After Phase 2A (2026-12-12):** `/`, `/en` and `/ar` each send **145.6 KiB** (149,060 bytes, brotli): 7.8 KiB above Phase 1, 4.4 KiB left under the budget. Of the 7.8 KiB, the three client components of the home page are under 1 KiB together (the menu sheet about 0.46 KiB, the news strip's pause about 0.32 KiB, the theme switch's button about 0.18 KiB; each measured alone, so a little high). The rest is code that Next.js and lucide-react send for Server Components: the client part of `next/image` (about 4.4 KiB, sent once any picture uses it) and the icon base of lucide-react 1.x (about 1.1 KiB, sent once any icon is drawn). Two rules came out of it:
- A Server Component never imports from a client module it does not render: Next.js sends every client module a page imports. `buttonVariants` lives in `src/components/ui/button-variants.ts` (no Base UI), and the theme switch is a Server Component around a 0.2 KiB client button (`theme-toggle.tsx`). Before that split, the three pages sent 161.6 KiB.
- `next/link` is not used on the home pages or the 404: a link between two root layouts is a full page load anyway, and `Link` adds its code to the shared chunks.

**After Phase 2B (2026-12-12):** `/`, `/en` and `/ar` each send **146.9 KiB** (150,409 bytes, brotli, measured in CI after the polish and harden pass): 1.3 KiB above Phase 2A for the two new client components, the lightbox and the contact form, 3.1 KiB left under the budget. The filters, the two arrangements of the achievements, the FAQ and the syllabus add no JavaScript (radios with `:has()`, `<details>`). The contact form takes the field style from `src/components/ui/field-control.ts`, which imports nothing, so Base UI's input is not sent. `/pledges`, `/terms` and `/privacy` send **145.5 KiB** (148,970 bytes) each: the header's menu sheet and the theme switch, no code of their own.

**The multi-page site (2026-12-15):** the one home page became eight pages in three languages (`docs/plans/site-pages.md`). Each page loads only the client parts of its own sections: the home page keeps the menu sheet, the news strip's pause and the theme switch; the lightbox is on `/gallery`, the contact form on `/contact`. Measured here (brotli, `npm run perf:js`): `/`, `/en`, `/ar` **147.2 KiB**; `/about`, `/departments`, `/achievements` and their twins **147.1 KiB**. The home page also loads about 12 video pictures and 6 photographs instead of 103 pictures, and is 9,892px tall on a phone instead of 46,381px.

Admin screens: first paint of the shell under 1 s on a laptop; a filtered list of 25 rows under 400 ms server time with 5,000 applications in the table.

A page over budget is not done. Fix the cause; never raise the budget.

## 5. How it is enforced

- `ensureStatic` fails the build if a public page turns dynamic.
- Lighthouse CI (`@lhci/cli`, `lighthouserc.json`) runs in GitHub Actions with the performance, LCP, CLS and TBT budgets above (added in Phase 0, auditing `/`). The workflow starts `next start` itself and requests each page once before Lighthouse collects (Phase 2B): a freshly started server's first request loads its code, and that cold first run had given `/` a TBT of 308 and 664 ms while every other run stayed under 50 ms. The median of three runs still decides. **The slow first run belongs to the job, not to `/` (2026-12-12).** After the server warm-up the first run of `/` was still slow (846 ms, with 40 and 56 ms after it). For one CI run `/en` went first: the slow run moved to `/en` (1,296 ms, then 54 and 54) and `/` measured 24, 58 and 72 ms. In that run style and layout, HTML parsing and script time were all 2–4 times higher, so it is a cold browser on the runner, not the page's code. The job therefore runs one Lighthouse pass on `/` before the measured ones and deletes its report (one pass in total, not one per page); `/` is first again. The median of three still judges. In the first run with the warm-up pass, the three runs of `/` gave 49, 68 and 63 ms. On the short sub-pages the hydration task (about 120–170 ms, the same on every page) lands inside the TBT window, so their TBT is about 100–120 ms on every run, against about 40 ms on the home pages. Each public page joins its `url` list in the phase that builds it: `/en` and `/ar` in Phase 2A, `/pledges`, `/terms`, `/privacy` in Phase 2B, `/apply` in Phase 3, `/status` in Phase 7 (`07-BUILD-PLAN.md`), and the seven Bengali pages of the site (`/about` … `/contact`) with the multi-page site (2026-12-15; their English and Arabic twins use the same components and scripts and are measured locally, `docs/review/REPORT.md` item 6).
- The JavaScript budget is checked after Lighthouse by `npm run perf:js` (`scripts/check-js-budget.ts`; the budgets are in `scripts/js-budget.ts`). Lighthouse runs against `next start`, which sends gzip, so it measures the scripts each run loaded again as Vercel serves them (brotli).
- `npm run build` output is read in every pull request: every public route must be listed as static.
- Bulk email runs in batches of 10 per request with progress shown in the browser, so no request runs long (`04-ARCHITECTURE.md` → "Bulk email").
