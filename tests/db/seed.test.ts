// The departments and classes seeded by the migration of 2026-12-13 (docs/05-DATABASE.md;
// docs/handoff/registration-form-2027.md). Built on a fresh database without the test fixtures,
// which replace the seeded list with their own.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import form from "../../content/form.json";
import { MIGRATIONS_DIR } from "./global-setup";

const SEED_MIGRATION = "20261213120000_departments_and_optional_class.sql";
let db: PGlite;

beforeAll(async () => {
  db = await PGlite.create();
  await db.exec(readFileSync(path.join(import.meta.dirname, "supabase-shim.sql"), "utf8"));
  for (const file of readdirSync(MIGRATIONS_DIR).filter((f) => f.endsWith(".sql")).sort()) {
    await db.exec(readFileSync(path.join(MIGRATIONS_DIR, file), "utf8"));
  }
}, 60_000);

afterAll(async () => {
  await db?.close();
});

async function listed() {
  const departments = await db.query<{ name: string; sort_order: number; is_active: boolean }>(
    "select name, sort_order, is_active from public.departments order by sort_order",
  );
  const classes = await db.query<{ name: string; department: string }>(
    `select c.name, d.name as department from public.class_levels c
     join public.departments d on d.id = c.department_id order by d.sort_order, c.sort_order`,
  );
  return { departments: departments.rows, classes: classes.rows };
}

describe("the seeded departments and classes", () => {
  it("are the madrasa's six departments, in its order, all active", async () => {
    const { departments } = await listed();
    expect(departments.map((d) => d.name)).toEqual([
      "নাজেরা বিভাগ",
      "হিফজ সবকী বিভাগ",
      "হিফজ শোনানী বিভাগ",
      "প্রতিযোগিতা বিভাগ",
      "কিতাব বিভাগ",
      "ইফতা বিভাগ",
    ]);
    expect(departments.every((d) => d.is_active)).toBe(true);
  });

  it("give only কিতাব বিভাগ classes: the ten, in order", async () => {
    const { classes } = await listed();
    expect(new Set(classes.map((c) => c.department))).toEqual(new Set(["কিতাব বিভাগ"]));
    expect(classes.map((c) => c.name)).toEqual([
      "ইবতেদায়ী",
      "মিজান",
      "নাহবেমীর",
      "হেদায়াতুন্নাহু",
      "কাফিয়া",
      "শরহে বেকায়া",
      "জালালাইন",
      "মেশকাত",
      "তাকমীল",
      "আদব",
    ]);
  });

  it("are safe to run twice: the migration again adds nothing and fails nothing", async () => {
    const before = await listed();
    await db.exec(readFileSync(path.join(MIGRATIONS_DIR, SEED_MIGRATION), "utf8"));
    expect(await listed()).toEqual(before);
  });

  it("set the owner's closed message (2026-12-13) as the stored row and the default, the same as content's fallback", async () => {
    const NEW = form.closed.message;
    expect(NEW).toBe("যেকোনো প্রয়োজনে মাদরাসার নিচের নম্বরে যোগাযোগ করুন।");
    const { rows } = await db.query<{ closed_message: string }>("select closed_message from public.settings");
    expect(rows[0].closed_message).toBe(NEW);
    const def = await db.query<{ d: string }>(
      "select column_default as d from information_schema.columns where table_schema = 'public' and table_name = 'settings' and column_name = 'closed_message'",
    );
    expect(def.rows[0].d).toContain(NEW);
  });

  it("replace an earlier default still stored in the row", async () => {
    await db.exec(
      "update public.settings set closed_message = 'অনলাইন ভর্তি রেজিস্ট্রেশন বর্তমানে বন্ধ আছে। ভর্তির সময় জানতে মাদরাসা কর্তৃপক্ষের নম্বরে যোগাযোগ করুন।' where id",
    );
    await db.exec(readFileSync(path.join(MIGRATIONS_DIR, SEED_MIGRATION), "utf8"));
    const { rows } = await db.query<{ closed_message: string }>("select closed_message from public.settings");
    expect(rows[0].closed_message).toBe(form.closed.message);
  });

  it("leave a closed message the madrasa wrote itself alone", async () => {
    await db.exec("update public.settings set closed_message = 'মাদরাসার নিজের বার্তা' where id");
    await db.exec(readFileSync(path.join(MIGRATIONS_DIR, SEED_MIGRATION), "utf8"));
    const { rows } = await db.query<{ closed_message: string }>("select closed_message from public.settings");
    expect(rows[0].closed_message).toBe("মাদরাসার নিজের বার্তা");
  });

  it("leave the class column optional", async () => {
    const { rows } = await db.query<{ is_nullable: string }>(
      "select is_nullable from information_schema.columns where table_schema = 'public' and table_name = 'applications' and column_name = 'class_level_id'",
    );
    expect(rows[0].is_nullable).toBe("YES");
  });
});
