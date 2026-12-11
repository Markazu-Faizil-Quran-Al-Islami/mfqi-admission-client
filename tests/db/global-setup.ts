// Builds the database once per test run: the Supabase stand-ins, every migration in
// supabase/migrations/ in order, then the fixtures. Saved as a data directory that each
// test file loads in about a second (starting PGlite from scratch takes 10-15 seconds).
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

import { PGlite } from "@electric-sql/pglite";
import type { TestProject } from "vitest/node";

import { SEED_SQL } from "./fixtures";

declare module "vitest" {
  export interface ProvidedContext {
    dbTemplatePath: string;
  }
}

const ROOT = path.resolve(import.meta.dirname, "../..");
export const MIGRATIONS_DIR = path.join(ROOT, "supabase/migrations");

export default async function setup(project: TestProject) {
  const db = await PGlite.create();
  try {
    await db.exec(readFileSync(path.join(import.meta.dirname, "supabase-shim.sql"), "utf8"));

    const migrations = readdirSync(MIGRATIONS_DIR).filter((f) => f.endsWith(".sql")).sort();
    if (migrations.length === 0) throw new Error("no migrations in supabase/migrations/");
    for (const file of migrations) {
      try {
        await db.exec(readFileSync(path.join(MIGRATIONS_DIR, file), "utf8"));
      } catch (e) {
        throw new Error(`migration ${file} failed in PGlite: ${(e as Error).message}`);
      }
    }

    await db.exec(SEED_SQL);

    const dir = mkdtempSync(path.join(os.tmpdir(), "mfqi-db-"));
    const file = path.join(dir, "template.tar");
    const dump = await db.dumpDataDir("none");
    writeFileSync(file, Buffer.from(await dump.arrayBuffer()));
    project.provide("dbTemplatePath", file);

    return () => rmSync(dir, { recursive: true, force: true });
  } finally {
    await db.close();
  }
}
