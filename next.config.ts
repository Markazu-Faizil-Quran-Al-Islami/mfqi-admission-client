import type { NextConfig } from "next";

import { contentSecurityPolicy } from "./src/lib/security/csp";

// Starting point (docs/08-SETUP.md, step 8). The Content Security Policy (Phase 8) is built in
// src/lib/security/csp.ts and sent below: one for the public pages, one for the admin.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

// The PDF fonts are read from disk at run time, so they must travel with the server code
// of every route that builds a PDF (docs/04-ARCHITECTURE.md, "PDFs").
const pdfFonts = ["./assets/fonts/**/*"];

// The year of the build in Dhaka, for the footer's copyright line: a static page shows the year
// it was built, and every deploy renews it (owner, 2026-12-12).
const buildYear = new Intl.DateTimeFormat("en", { year: "numeric", timeZone: "Asia/Dhaka" }).format(
  new Date(),
);

const dev = process.env.NODE_ENV === "development";

const nextConfig: NextConfig = {
  env: { BUILD_YEAR: buildYear },
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // The app has one root layout per language (docs/11-HOMEPAGE.md §2), so there is no single
    // layout for an unmatched URL. src/app/global-not-found.tsx is the 404 for every one of them;
    // the bundled docs give no non-experimental way for multiple root layouts.
    globalNotFound: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // pdfkit reads its own data files from disk; bundling it breaks that.
  serverExternalPackages: ["pdfkit"],
  outputFileTracingIncludes: {
    "/api/pdf/**": pdfFonts,
    "/apply": pdfFonts,
    "/admin/**": pdfFonts,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Quality 90 for the gallery and its lightbox (owner, 2026-12-12); 75 everywhere else.
    qualities: [75, 90],
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      // Every page but the admin and the PDF route (a PDF needs no policy of its own).
      {
        source: "/:path((?!admin|api/).*)",
        headers: [{ key: "Content-Security-Policy", value: contentSecurityPolicy("public", undefined, dev) }],
      },
      {
        source: "/admin/:path*",
        headers: [{ key: "Content-Security-Policy", value: contentSecurityPolicy("admin", process.env.NEXT_PUBLIC_SUPABASE_URL, dev) }],
      },
      // docs/06-SECURITY.md: admin answers are never stored by a shared cache, and never indexed.
      {
        source: "/admin/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
};

export default nextConfig;
