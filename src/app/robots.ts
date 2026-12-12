import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/site-url";

/** Everything public may be indexed; the admin, the API and the developer pages may not
 * (docs/02-SITE-STRUCTURE.md; /dev added by the owner, 2026-12-12). */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/dev"] },
    sitemap: new URL("/sitemap.xml", siteUrl).href,
  };
}
