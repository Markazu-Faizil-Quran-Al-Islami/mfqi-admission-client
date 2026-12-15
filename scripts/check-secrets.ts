// After `next build`: no secret is in what the browser downloads (docs/06-SECURITY.md, pre-launch
// check 8). It reads every file under .next/static and fails when one holds Supabase's secret-key
// prefix ("sb_secret_") or the value of a secret set in this environment (SUPABASE_SECRET_KEY,
// TURNSTILE_SECRET_KEY, SMTP_PASSWORD). It prints only the variable's name, never the value.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const root = path.join(process.cwd(), ".next", "static");
const SECRETS = ["SUPABASE_SECRET_KEY", "TURNSTILE_SECRET_KEY", "SMTP_PASSWORD"] as const;

function* files(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) yield* files(p);
    else yield p;
  }
}

const needles: { label: string; value: string }[] = [{ label: 'the prefix "sb_secret_"', value: "sb_secret_" }];
for (const name of SECRETS) {
  const value = process.env[name];
  // Quoted, so a short local value ("stand-in") is not found inside a longer public one.
  if (value && value.length >= 6) needles.push({ label: name, value: JSON.stringify(value) });
}

let count = 0;
let found = 0;
for (const file of files(root)) {
  if (!/\.(js|css|html|json|txt|map)$/.test(file)) continue;
  count++;
  const text = readFileSync(file, "utf8");
  for (const n of needles) {
    if (text.includes(n.value)) {
      found++;
      console.error(`✗ ${path.relative(process.cwd(), file)} contains ${n.label}`);
    }
  }
}
console.log(`${count} files read; looked for ${needles.map((n) => n.label).join(", ")}`);
if (found) process.exit(1);
console.log("No secret in the browser's files.");
