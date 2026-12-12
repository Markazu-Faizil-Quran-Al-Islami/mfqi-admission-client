/**
 * The address the site is served from (NEXT_PUBLIC_SITE_URL; production https://mfqi.org,
 * docs/10-OPEN-ITEMS.md I-7). A preview deployment without it falls back to its own Vercel
 * address, local work to localhost. Used for metadataBase, hreflang alternates, the sitemap and
 * robots.txt. No code names the domain itself (tests/unit/site-url.test.ts).
 */
export const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000"),
);
