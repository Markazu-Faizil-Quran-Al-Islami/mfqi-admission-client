// The content gate behind `npm run content:check` (docs/03-CONTENT.md, "Launch gate").
// Reads content/ from disk, so a JSON file without a schema is caught too.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { findTodos, findUnreviewed, findUnsuppliedPlaceholders, type Finding } from "./audit";
import { CONTENT_SCHEMAS, parseContent, type ContentFile } from "./schemas";

export type ContentMode = "preview" | "production";

export type ContentReport = {
  mode: ContentMode;
  /** Schema failures, unreadable files, files without a schema. Fail in every mode. */
  errors: string[];
  todos: Finding[];
  unreviewed: Finding[];
  unsupplied: Finding[];
  /** 1 when there are errors; in production mode also while todos or unreviewed is not empty. */
  exitCode: 0 | 1;
};

export function parseMode(value: string | undefined): ContentMode {
  const mode = value?.trim() || "preview";
  if (mode !== "preview" && mode !== "production") {
    throw new Error(`CONTENT_MODE must be "preview" or "production", not "${mode}"`);
  }
  return mode;
}

/** JSON files in content/ and content/pages/, as "site.json" or "pages/home.json". */
function listJsonFiles(contentDir: string): string[] {
  return readdirSync(contentDir, { recursive: true, encoding: "utf8" })
    .map((f) => f.split(path.sep).join("/"))
    .filter((f) => f.endsWith(".json"))
    .sort();
}

export function checkContent(contentDir: string, mode: ContentMode): ContentReport {
  const errors: string[] = [];
  const todos: Finding[] = [];
  const unreviewed: Finding[] = [];
  const unsupplied: Finding[] = [];

  const onDisk = listJsonFiles(contentDir);
  for (const file of Object.keys(CONTENT_SCHEMAS)) {
    if (!onDisk.includes(file)) errors.push(`content/${file} is missing`);
  }

  for (const file of onDisk) {
    if (!(file in CONTENT_SCHEMAS)) {
      errors.push(`content/${file} has no schema in src/lib/content/schemas.ts`);
      continue;
    }
    let data: unknown;
    try {
      data = JSON.parse(readFileSync(path.join(contentDir, file), "utf8"));
    } catch (e) {
      errors.push(`content/${file} is not valid JSON: ${(e as Error).message}`);
      continue;
    }
    try {
      parseContent(file as ContentFile, data);
    } catch (e) {
      errors.push((e as Error).message);
    }
    todos.push(...findTodos(file, data));
    unreviewed.push(...findUnreviewed(file, data));
    unsupplied.push(...findUnsuppliedPlaceholders(file, data));
  }

  const blocked = errors.length > 0 || (mode === "production" && (todos.length > 0 || unreviewed.length > 0));
  return { mode, errors, todos, unreviewed, unsupplied, exitCode: blocked ? 1 : 0 };
}
