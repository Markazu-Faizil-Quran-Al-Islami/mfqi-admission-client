// The launch gate's three lists (docs/03-CONTENT.md, "Launch gate"): {{TODO}} markers,
// texts not yet approved ("reviewed": false), and placeholders the code does not supply.
// Pure functions over parsed JSON, shared by scripts/check-content.ts and the unit tests.
import { suppliedAt } from "./placeholders";

export type Finding = { file: string; path: string; text: string };

const TODO = /\{\{TODO:[^}]*\}\}/g;
// {name}, but not the {{TODO: ...}} markers.
const PLACEHOLDER = /(?<!\{)\{([a-z_]+)\}(?!\})/g;

type Visit = (value: unknown, path: string) => void;

function walk(value: unknown, path: string, visit: Visit): void {
  visit(value, path);
  if (Array.isArray(value)) {
    value.forEach((item, i) => walk(item, path ? `${path}.${i}` : String(i), visit));
  } else if (value !== null && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      // The files' own comments are not content a visitor reads.
      if (key.startsWith("_")) continue;
      walk(item, path ? `${path}.${key}` : key, visit);
    }
  }
}

/** Every {{TODO: ...}} marker, with where it is. */
export function findTodos(file: string, data: unknown): Finding[] {
  const found: Finding[] = [];
  walk(data, "", (value, path) => {
    if (typeof value !== "string") return;
    for (const match of value.matchAll(TODO)) found.push({ file, path, text: match[0] });
  });
  return found;
}

/** Every object marked "reviewed": false (the whole file, or one page inside it). */
export function findUnreviewed(file: string, data: unknown): Finding[] {
  const found: Finding[] = [];
  walk(data, "", (value, path) => {
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      if ((value as Record<string, unknown>).reviewed === false) {
        found.push({ file, path: path || "(whole file)", text: '"reviewed": false' });
      }
    }
  });
  return found;
}

/** Every {placeholder} in the file that the code does not supply at that place. */
export function findUnsuppliedPlaceholders(file: string, data: unknown): Finding[] {
  const found: Finding[] = [];
  walk(data, "", (value, path) => {
    if (typeof value !== "string") return;
    const supplied = suppliedAt(file, path);
    for (const match of value.matchAll(PLACEHOLDER)) {
      if (!supplied.has(match[1])) found.push({ file, path, text: match[0] });
    }
  });
  return found;
}
