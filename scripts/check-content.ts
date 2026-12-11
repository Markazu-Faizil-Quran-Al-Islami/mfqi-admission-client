// npm run content:check (and automatically before npm run build, as "prebuild").
// docs/03-CONTENT.md, "Launch gate". CONTENT_MODE=production blocks the build while a
// {{TODO}} marker or a "reviewed": false text remains; preview (the default) only lists them.
import path from "node:path";

import type { Finding } from "../src/lib/content/audit";
import { checkContent, parseMode } from "../src/lib/content/check";

function printList(title: string, items: Finding[]): void {
  console.log(`\n${title}: ${items.length}`);
  for (const f of items) console.log(`  content/${f.file} → ${f.path}: ${f.text}`);
}

const mode = parseMode(process.env.CONTENT_MODE);
const report = checkContent(path.resolve(process.cwd(), "content"), mode);

console.log(`Content check (CONTENT_MODE=${mode})`);
printList("{{TODO}} markers", report.todos);
printList('Not yet approved by the madrasa ("reviewed": false)', report.unreviewed);
printList("Placeholders the code does not supply", report.unsupplied);

if (report.errors.length > 0) {
  console.error(`\nErrors: ${report.errors.length}`);
  for (const e of report.errors) console.error(`  ${e.replaceAll("\n", "\n    ")}`);
}

if (report.exitCode !== 0) {
  console.error(
    report.errors.length > 0
      ? "\nContent check failed: fix the errors above."
      : "\nContent check failed: production mode needs every {{TODO}} filled and every text approved.",
  );
} else {
  console.log("\nContent check passed.");
}
process.exitCode = report.exitCode;
