// docs/05-DATABASE.md, "Access rules": RLS on every table, nothing for anon, and exactly the
// rights the document lists for authenticated and service_role.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { anon, disabledStaff, outsider, service, setupTestDb } from "./harness";

const db = setupTestDb();

const ROOT = path.resolve(import.meta.dirname, "../..");
const API_ROLES = ["anon", "authenticated", "service_role"] as const;
const TABLE_RIGHTS = ["select", "insert", "update", "delete", "truncate", "references", "trigger"];

const TABLES = [
  "applications",
  "audit_log",
  "class_levels",
  "departments",
  "email_log",
  "reg_counters",
  "settings",
  "staff",
];

/** docs/05-DATABASE.md → "Access rules". Anything not listed here must be refused. */
const EXPECTED_TABLE_RIGHTS: Record<string, string[]> = {
  "authenticated:applications": ["select", "update", "delete"],
  "authenticated:audit_log": ["select"],
  "authenticated:class_levels": ["select", "insert", "update", "delete"],
  "authenticated:departments": ["select", "insert", "update", "delete"],
  "authenticated:email_log": ["select", "insert"],
  "authenticated:settings": ["select", "update"],
  "authenticated:staff": ["select", "insert", "update", "delete"],
  "service_role:email_log": ["insert"],
};

/** docs/05-DATABASE.md → "Functions", plus the three policy helpers RLS needs. */
const EXPECTED_EXECUTE = [
  "authenticated:private.aal_ok",
  "authenticated:private.application_matches",
  "authenticated:private.is_manager",
  "authenticated:private.is_staff",
  "authenticated:private.staff_role",
  "authenticated:public.admin_application_ids",
  "authenticated:public.admin_application_rows",
  "authenticated:public.admin_applications",
  "authenticated:public.admin_audit_log",
  "authenticated:public.admin_dashboard",
  "authenticated:public.admin_email_log",
  "authenticated:public.admin_exam_dates",
  "authenticated:public.application_counts",
  "authenticated:public.application_history",
  "authenticated:public.log_event",
  "authenticated:public.my_access",
  "authenticated:public.update_my_name",
  "service_role:public.application_by_token",
  "service_role:public.application_status_lookup",
  "service_role:public.public_config",
  "service_role:public.submit_application",
];

describe("the migrations", () => {
  it("the first migration is the reviewed schema in docs/database/init_admission.sql", () => {
    const dir = path.join(ROOT, "supabase/migrations");
    const first = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()[0];
    const normalize = (s: string) => s.replace(/\r\n/g, "\n");
    expect(normalize(readFileSync(path.join(dir, first), "utf8"))).toBe(
      normalize(readFileSync(path.join(ROOT, "docs/database/init_admission.sql"), "utf8")),
    );
  });
});

describe("row-level security", () => {
  it("is on for every table in public", async () => {
    const rows = await db().sys(
      `select c.relname, c.relrowsecurity from pg_class c
       join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public' and c.relkind in ('r', 'p') order by 1`,
    );
    expect(rows.map((r) => r.relname)).toEqual(TABLES);
    for (const r of rows) expect(r.relrowsecurity, `${r.relname}`).toBe(true);
  });

  it("gives no policy to anon or to public", async () => {
    const rows = await db().sys(
      `select tablename, policyname, roles::text[] as roles from pg_policies where schemaname = 'public'`,
    );
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      expect(r.roles, `${r.tablename}.${r.policyname}`).toEqual(["authenticated"]);
    }
  });
});

describe("table rights", () => {
  it("match the access rules exactly, for every API role and table", async () => {
    const rows = await db().sys(
      `select r.role, t.tbl, array_agg(p.priv order by p.priv) filter (where has_table_privilege(r.role, 'public.' || t.tbl, p.priv)) as rights
       from unnest($1::text[]) as r(role), unnest($2::text[]) as t(tbl), unnest($3::text[]) as p(priv)
       group by 1, 2`,
      [API_ROLES, TABLES, TABLE_RIGHTS],
    );
    const actual: Record<string, string[]> = {};
    for (const r of rows) {
      const rights = (r.rights as string[] | null) ?? [];
      if (rights.length > 0) actual[`${r.role}:${r.tbl}`] = rights;
    }
    const expected = Object.fromEntries(
      Object.entries(EXPECTED_TABLE_RIGHTS).map(([k, v]) => [k, [...v].sort()]),
    );
    expect(actual).toEqual(expected);
  });

  it("anon cannot use any sequence or reach the private schema", async () => {
    const seq = await db().sys(
      `select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public' and c.relkind = 'S'
         and (has_sequence_privilege('anon', c.oid, 'usage') or has_sequence_privilege('anon', c.oid, 'select'))`,
    );
    expect(seq).toEqual([]);
    const [schema] = await db().sys(`select has_schema_privilege('anon', 'private', 'usage') as usage`);
    expect(schema.usage).toBe(false);
  });

  it("a table added by a later migration starts with no rights for the API roles", async () => {
    await db().sys("create table public.added_later (id int primary key)");
    const rows = await db().sys(
      `select r.role, p.priv from unnest($1::text[]) as r(role), unnest($2::text[]) as p(priv)
       where has_table_privilege(r.role, 'public.added_later', p.priv)`,
      [API_ROLES, TABLE_RIGHTS],
    );
    expect(rows).toEqual([]);
  });
});

describe("function rights", () => {
  it("match docs/05-DATABASE.md exactly: no function for anon, each one granted on purpose", async () => {
    const rows = await db().sys(
      `select r.role || ':' || n.nspname || '.' || p.proname as grant
       from pg_proc p join pg_namespace n on n.oid = p.pronamespace, unnest($1::text[]) as r(role)
       where n.nspname in ('public', 'private') and has_function_privilege(r.role, p.oid, 'execute')
       order by 1`,
      [API_ROLES],
    );
    expect(rows.map((r) => r.grant)).toEqual(EXPECTED_EXECUTE);
  });
});

describe("anon (the publishable key without a session)", () => {
  it.each(TABLES)("cannot read %s", async (table) => {
    await db().refused(anon, `select * from public.${table}`, [], "42501");
  });

  it("cannot insert an application directly", async () => {
    await db().refused(anon, "insert into public.applications (reg_no) values ('MFQ-26-9999')", [], "42501");
  });

  it.each([
    ["submit_application", "select public.submit_application('{}'::jsonb)"],
    ["public_config", "select public.public_config()"],
    ["application_status_lookup", "select public.application_status_lookup('MFQ-26-0001', '01712345678')"],
    ["application_by_token", "select public.application_by_token(repeat('a', 64))"],
    ["log_event", "select public.log_event('login')"],
    ["my_access", "select public.my_access()"],
    ["update_my_name", "select public.update_my_name('x')"],
    ["application_counts", "select public.application_counts()"],
    ["admin_applications", "select public.admin_applications('{}'::jsonb)"],
    ["admin_application_rows", "select public.admin_application_rows('{}'::jsonb)"],
    ["admin_application_ids", "select public.admin_application_ids('{}'::jsonb)"],
    ["application_history", "select public.application_history(gen_random_uuid())"],
    ["admin_email_log", "select public.admin_email_log('{}'::jsonb)"],
    ["admin_dashboard", "select public.admin_dashboard('{}'::jsonb)"],
    ["admin_exam_dates", "select public.admin_exam_dates()"],
    ["admin_audit_log", "select public.admin_audit_log('{}'::jsonb)"],
  ])("cannot call %s", async (_name, sql) => {
    await db().refused(anon, sql, [], "42501");
  });
});

describe("service_role (the server's secret key)", () => {
  it.each(TABLES)("cannot read %s directly", async (table) => {
    await db().refused(service, `select * from public.${table}`, [], "42501");
  });

  it("cannot update or delete applications directly", async () => {
    await db().refused(service, "update public.applications set staff_note = 'x'", [], "42501");
    await db().refused(service, "delete from public.applications", [], "42501");
  });

  it("can add an email_log row (the registration email)", async () => {
    await db().as(
      service,
      "insert into public.email_log (to_email, kind, status) values ('a@example.com', 'registration', 'sent')",
    );
    const rows = await db().sys("select kind, status, sent_by from public.email_log");
    expect(rows).toEqual([{ kind: "registration", status: "sent", sent_by: null }]);
  });

  it("cannot call log_event", async () => {
    await db().refused(service, "select public.log_event('login')", [], "42501");
  });
});

describe("a signed-in user who is not active staff", () => {
  it.each([
    ["without a staff row", outsider],
    ["with a disabled staff row", disabledStaff],
  ])("sees zero rows everywhere (%s)", async (_name, actor) => {
    await db().openRegistration();
    await db().submit();
    await db().sys("insert into public.email_log (to_email, kind, status) values ('a@example.com', 'registration', 'sent')");
    for (const table of TABLES.filter((t) => t !== "reg_counters")) {
      expect(await db().as(actor, `select * from public.${table}`), table).toEqual([]);
    }
    await db().refused(actor, "select * from public.reg_counters", [], "42501");
  });

  it("changes nothing", async () => {
    await db().openRegistration();
    const app = await db().submit();
    expect(await db().affects(outsider, "update public.applications set staff_note = 'x'")).toBe(0);
    expect(await db().affects(outsider, "delete from public.applications")).toBe(0);
    expect(await db().affects(outsider, "update public.settings set registration_open = false")).toBe(0);
    expect(await db().affects(disabledStaff, "update public.settings set registration_open = false")).toBe(0);
    expect((await db().application(app.id)).staff_note).toBeNull();
  });

  it("cannot write to the log", async () => {
    await db().refused(outsider, "select public.log_event('login')", [], "42501");
    await db().refused(disabledStaff, "select public.log_event('login')", [], "42501");
    await db().refused(
      outsider,
      `insert into public.email_log (to_email, kind, status, sent_by) values ('a@example.com', 'registration', 'sent', auth.uid())`,
      [],
      "42501",
    );
  });
});
