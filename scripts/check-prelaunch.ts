// The pre-launch checks of docs/06-SECURITY.md that are plain HTTP calls with only the PUBLIC key
// (no secret, no session): 1 (no table data without a session), 2 (submit_application is not
// callable with the publishable key), 9 (security headers, the Content Security Policy included)
// and 10 (the photo bucket lists and serves nothing without a signed URL).
//
// It only reads; it writes nothing. Locally against the stand-in (docs/review/REPORT.md, item 7):
//   SUPABASE_URL=http://127.0.0.1:54399 SUPABASE_PUBLISHABLE_KEY=stand-in-publishable \
//   SITE_URL=http://localhost:3100 npx tsx scripts/check-prelaunch.ts
// The owner, against the real project and Production (docs/review/GO-LIVE.md, G7): the same with
// the project URL, its publishable key (public by design) and SITE_URL=https://mfqi.org.
const SUPABASE_URL = process.env.SUPABASE_URL ?? "";
const KEY = process.env.SUPABASE_PUBLISHABLE_KEY ?? "";
const SITE = process.env.SITE_URL ?? "http://localhost:3100";
const BUCKET = process.env.SUPABASE_PHOTO_BUCKET ?? "applicant-photos";

if (!SUPABASE_URL || !KEY) {
  console.error("Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY (the public key only).");
  process.exit(2);
}

const anon = { apikey: KEY, Authorization: `Bearer ${KEY}` };
let failed = 0;
const result = (ok: boolean, n: string, msg: string) => {
  if (!ok) failed++;
  console.log(`${ok ? "✓" : "✗"} ${n}  ${msg}`);
};

async function main() {
  // 1. With the publishable key and no session, the tables give no data.
  for (const table of ["applications", "audit_log", "staff", "email_log", "settings"]) {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*&limit=1`, { headers: anon });
    const body = await r.text();
    const rows = r.ok ? (JSON.parse(body) as unknown[]) : [];
    result(rows.length === 0, "1", `${table}: HTTP ${r.status}, ${rows.length} rows`);
  }

  // 2. submit_application cannot be called with the publishable key.
  const s = await fetch(`${SUPABASE_URL}/rest/v1/rpc/submit_application`, {
    method: "POST",
    headers: { ...anon, "Content-Type": "application/json" },
    body: "{}",
  });
  result([401, 403, 404].includes(s.status), "2", `submit_application with the publishable key: HTTP ${s.status}`);

  // 9. The security headers on a public page and on the staff sign-in.
  const want = ["x-content-type-options", "x-frame-options", "referrer-policy", "permissions-policy", "strict-transport-security", "content-security-policy"];
  for (const path of ["/", "/apply", "/admin/login"]) {
    const r = await fetch(`${SITE}${path}`, { redirect: "manual" });
    const missing = want.filter((h) => !r.headers.get(h));
    const csp = r.headers.get("content-security-policy") ?? "";
    const tight = csp.includes("object-src 'none'") && csp.includes("frame-ancestors 'none'") && !csp.includes("unsafe-eval");
    result(missing.length === 0 && tight, "9", `${path}: ${missing.length ? `missing ${missing.join(", ")}` : "all six headers"}${tight ? "" : "; the CSP is not the expected one"}`);
    if (path.startsWith("/admin")) {
      const cc = r.headers.get("cache-control") ?? "";
      result(cc.includes("no-store") && cc.includes("private"), "9", `${path}: Cache-Control "${cc}"`);
    }
  }

  // 10. The photo bucket lists nothing and serves nothing without a signed URL.
  const list = await fetch(`${SUPABASE_URL}/storage/v1/object/list/${BUCKET}`, {
    method: "POST",
    headers: { ...anon, "Content-Type": "application/json" },
    body: JSON.stringify({ prefix: "", limit: 10 }),
  });
  const answer: unknown = list.ok ? await list.json().catch(() => null) : null;
  const entries = Array.isArray(answer) ? answer.length : 0;
  result(entries === 0, "10", `listing ${BUCKET}: HTTP ${list.status}, ${Array.isArray(answer) ? `${entries} entries` : "no list"}`);
  const pub = await fetch(`${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/26/any.jpg`);
  result(!pub.ok, "10", `a public URL into ${BUCKET}: HTTP ${pub.status}`);

  console.log(failed ? `\n${failed} check(s) failed.` : "\nAll checks passed.");
  process.exit(failed ? 1 : 0);
}

void main();
