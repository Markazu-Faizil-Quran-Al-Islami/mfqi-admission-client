// The Content Security Policy (docs/06-SECURITY.md → "Headers"; Phase 8). Read by next.config.ts,
// which sends it with every page; tested in tests/unit/csp.test.ts.
//
// Static, not nonce-based (DECISIONS D8-1): the pages are built ahead (the public ones entirely,
// the admin as a prerendered shell with partial prerendering, `cacheComponents`), and Next.js's
// own guide says a nonce cannot reach the scripts of a prebuilt page or shell. So inline scripts
// (Next.js's page data, the theme switch's first-paint script) stay allowed, and everything else
// is closed to this site plus the few services the pages use:
// - Cloudflare Turnstile: its script and its frame (the form, /status, the staff sign-in);
// - the Google map on /contact: a frame, from maps.google.com and www.google.com;
// - WhatsApp: the contact form's fallback without JavaScript posts to wa.me (form-action);
// - the admin's applicant photos: short-lived signed URLs from the Supabase project (img-src).
// The YouTube videos are links and local thumbnails, so YouTube needs nothing here.

export type CspArea = "public" | "admin";

const TURNSTILE = "https://challenges.cloudflare.com";
const MAPS = ["https://maps.google.com", "https://www.google.com"];
const WHATSAPP = ["https://wa.me", "https://api.whatsapp.com"];

/** The policy for one part of the site, as one header value. */
export function contentSecurityPolicy(area: CspArea, supabaseUrl?: string, dev = false): string {
  const supabase = supabaseUrl ? new URL(supabaseUrl).origin : undefined;
  const directives: [string, ...string[]][] = [
    ["default-src", "'self'"],
    ["script-src", "'self'", "'unsafe-inline'", ...(dev ? ["'unsafe-eval'"] : []), TURNSTILE],
    ["style-src", "'self'", "'unsafe-inline'"],
    ["img-src", "'self'", "data:", "blob:", ...(area === "admin" && supabase ? [supabase] : [])],
    ["font-src", "'self'"],
    ["connect-src", "'self'", TURNSTILE],
    ["frame-src", TURNSTILE, ...(area === "public" ? MAPS : [])],
    ["worker-src", "'self'", "blob:"],
    ["object-src", "'none'"],
    ["base-uri", "'self'"],
    ["form-action", "'self'", ...(area === "public" ? WHATSAPP : [])],
    ["frame-ancestors", "'none'"],
  ];
  return directives.map((d) => d.join(" ")).join("; ");
}
