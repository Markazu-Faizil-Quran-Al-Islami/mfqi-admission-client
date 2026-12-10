import type { NextConfig } from "next";

// Starting point (docs/08-SETUP.md, step 8). The Content Security Policy is added in Phase 8.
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

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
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
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
