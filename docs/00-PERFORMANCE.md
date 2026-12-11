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

- **Fonts:** three families through `next/font/google` only: Noto Sans Bengali (400, 500, 600), Noto Serif Bengali (600, 700), Amiri (400, 700). `display: swap`, subsets `bengali`/`latin` and `arabic`. Preload only Noto Sans Bengali. Amiri is used for a few lines, so it is not preloaded. No font files in `public/`; the TTF files in `assets/fonts/` are for PDFs only and are never sent to a browser.
- **Images:** `next/image` with width, height and `sizes`. The public site has almost no images (logo, nothing else); patterns are inline SVG. Applicant photos in the admin are 96px thumbnails from a signed URL, lazy.
- **Scripts:** Server Components by default. `"use client"` only for: the admission form, the status checker, the theme switch, admin tables with selection, dialogs, charts. Turnstile loads when the visitor first touches the form; its box is reserved so nothing shifts.
- The browser resizes the applicant's photo (max 600×750, JPEG, ≤ 300 KB) before upload, so a 6 MB phone photo never travels over mobile data.

## 4. Budget (Lighthouse, mobile, every public page)

| Measure | Budget |
|---|---|
| Performance score | ≥ 95 |
| Largest Contentful Paint | ≤ 2.0 s |
| Cumulative Layout Shift | ≤ 0.05 |
| Total Blocking Time | ≤ 150 ms |
| JavaScript on `/` (first load, brotli) | ≤ 150 KiB |
| JavaScript on `/apply` (first load, brotli) | ≤ 190 KiB |

**JavaScript sizes are brotli, as Vercel serves them:** the scripts a page loads on first visit (not `noModule` polyfills, which modern browsers skip), each compressed with brotli quality 3. On 2026-12-11 that matched the bytes Vercel sent for the home page on registration.mfqi.org to within 3 bytes (145,910 computed, 145,913 served). Vercel's brotli is about the size of gzip, not maximum-quality brotli.

**Measured baseline (2026-12-11, Next.js 16.5.1, React 19.3.1):** a page with no client components sends **136.3 KiB** (139,611 bytes) of JavaScript: the framework's own runtime (React DOM and the router). The create-next-app starter page sends 142.3 KiB. The budget for `/` was 130 KB, written before this was measured; the owner set it to **150 KiB** on 2026-12-11. That leaves about 14 KiB above the framework for the home page's own code.

Admin screens: first paint of the shell under 1 s on a laptop; a filtered list of 25 rows under 400 ms server time with 5,000 applications in the table.

A page over budget is not done. Fix the cause; never raise the budget.

## 5. How it is enforced

- `ensureStatic` fails the build if a public page turns dynamic.
- Lighthouse CI (`@lhci/cli`, `lighthouserc.json`) runs in GitHub Actions with the performance, LCP, CLS and TBT budgets above (added in Phase 0, auditing `/`). Each public page joins its `url` list in the phase that builds it: `/pledges`, `/terms`, `/privacy` in Phase 2, `/apply` in Phase 3, `/status` in Phase 7 (`07-BUILD-PLAN.md`).
- The JavaScript budget is checked after Lighthouse by `npm run perf:js` (`scripts/check-js-budget.ts`; the budgets are in `scripts/js-budget.ts`). Lighthouse runs against `next start`, which sends gzip, so it measures the scripts each run loaded again as Vercel serves them (brotli).
- `npm run build` output is read in every pull request: every public route must be listed as static.
- Bulk email runs in batches of 10 per request with progress shown in the browser, so no request runs long (`04-ARCHITECTURE.md` → "Bulk email").
