// Test helpers for the database rules of docs/05-DATABASE.md.
//
// Each test file loads the template built by global-setup.ts into its own PGlite. Each test
// runs inside a transaction that is rolled back afterwards (setupTestDb() wires that up), so tests
// never see each other's rows. Each statement runs as one actor, in a savepoint, with the role
// and JWT claims Supabase would set: a refused statement leaves the transaction usable.
import { readFileSync } from "node:fs";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, expect, inject } from "vitest";

import { CLASSES, DEPARTMENTS, USERS } from "./fixtures";

export type Actor =
  | { kind: "anon" }
  | { kind: "service_role" }
  /** No session: a migration or the SQL editor (runs as postgres, auth.uid() is null). */
  | { kind: "system" }
  /** A signed-in user; aal "aal2" (past the authenticator) unless a test says otherwise. */
  | { kind: "user"; id: string; aal?: "aal1" | "aal2" };

export const anon: Actor = { kind: "anon" };
export const service: Actor = { kind: "service_role" };
export const system: Actor = { kind: "system" };
const user = (id: string): Actor => ({ kind: "user", id });
/** The same user before the authenticator code (aal1). */
export const atAal1 = (actor: Actor): Actor => ({ ...actor, aal: "aal1" }) as Actor;
export const superAdmin = user(USERS.superAdmin);
export const admin = user(USERS.admin);
export const examiner = user(USERS.examiner);
export const disabledStaff = user(USERS.disabled);
export const outsider = user(USERS.outsider);

export type Row = Record<string, unknown>;
export type DbError = Error & { code?: string };

export class Db {
  constructor(readonly pg: PGlite) {}

  /** Runs one statement as the actor. Throws the database error if it is refused. */
  async as(actor: Actor, sql: string, params: unknown[] = []): Promise<Row[]> {
    const pg = this.pg;
    await pg.exec("savepoint actor");
    try {
      const role =
        actor.kind === "system" ? null : actor.kind === "user" ? "authenticated" : actor.kind;
      const claims =
        actor.kind === "user"
          ? JSON.stringify({ sub: actor.id, role: "authenticated", aal: actor.aal ?? "aal2" })
          : actor.kind === "system"
            ? ""
            : JSON.stringify({ role });
      await pg.query("select set_config('request.jwt.claims', $1, true)", [claims]);
      if (role) await pg.exec(`set local role ${role}`);
      const result = await pg.query<Row>(sql, params);
      await pg.exec("reset role");
      await pg.query("select set_config('request.jwt.claims', '', true)");
      await pg.exec("release savepoint actor");
      return result.rows;
    } catch (e) {
      await pg.exec("rollback to savepoint actor");
      await pg.exec("release savepoint actor");
      throw e;
    }
  }

  /** The first row, as the actor. */
  async one(actor: Actor, sql: string, params: unknown[] = []): Promise<Row | undefined> {
    return (await this.as(actor, sql, params))[0];
  }

  /** As the system (postgres, no session): set-up and inspection. */
  sys(sql: string, params: unknown[] = []): Promise<Row[]> {
    return this.as(system, sql, params);
  }

  /** Expects the statement to be refused; returns the error. */
  async refused(actor: Actor, sql: string, params: unknown[] = [], code?: string): Promise<DbError> {
    let rows: Row[] | undefined;
    try {
      rows = await this.as(actor, sql, params);
    } catch (e) {
      const err = e as DbError;
      if (code) expect(err.code, err.message).toBe(code);
      return err;
    }
    throw new Error(`expected refusal, but it worked (${rows.length} rows): ${sql}`);
  }

  /** An UPDATE or DELETE that RLS hides the row from: no error, nothing changed. */
  async affects(actor: Actor, sql: string, params: unknown[] = []): Promise<number> {
    const rows = await this.as(actor, `with changed as (${sql} returning 1) select count(*)::int as n from changed`, params);
    return rows[0].n as number;
  }

  // ---------------------------------------------------------------------------------------
  // Applications
  // ---------------------------------------------------------------------------------------

  async openRegistration(sessionLabel = "১৪৪৮-১৪৪৯ হিজরি"): Promise<void> {
    await this.sys("update public.settings set registration_open = true, session_label = $1", [
      sessionLabel,
    ]);
  }

  /** Submits through submit_application() as the server (service_role). Registration must be open. */
  async submit(overrides: Record<string, unknown> = {}): Promise<{ id: string; reg_no: string; access_token: string }> {
    const rows = await this.as(service, "select * from public.submit_application($1::jsonb)", [
      JSON.stringify(validApplication(overrides)),
    ]);
    return rows[0] as { id: string; reg_no: string; access_token: string };
  }

  /** A new application already moved to `status` by the system, with the columns that status needs. */
  async applicationIn(
    status: Status,
    overrides: Record<string, unknown> = {},
  ): Promise<{ id: string; reg_no: string; access_token: string }> {
    const app = await this.submit(overrides);
    if (status !== "pending") {
      await this.sys(`update public.applications set ${requirementsOf(status)}, status = $2 where id = $1`, [
        app.id,
        status,
      ]);
    }
    return app;
  }

  async application(id: string): Promise<Row> {
    const rows = await this.sys("select * from public.applications where id = $1", [id]);
    return rows[0];
  }

  /** Audit rows of one action, oldest first. */
  auditRows(action: string): Promise<Row[]> {
    return this.sys("select * from public.audit_log where action = $1 order by id", [action]);
  }
}

export type Status =
  | "pending"
  | "exam_scheduled"
  | "absent"
  | "passed"
  | "failed"
  | "admitted"
  | "cancelled";

export const STATUSES: Status[] = [
  "pending",
  "exam_scheduled",
  "absent",
  "passed",
  "failed",
  "admitted",
  "cancelled",
];

/** SET clauses that satisfy the table's checks for a status (docs/05-DATABASE.md). */
export function requirementsOf(status: Status): string {
  switch (status) {
    case "exam_scheduled":
    case "absent":
      return "exam_at = coalesce(exam_at, '2027-01-09 03:00+00')";
    case "passed":
      return "exam_at = coalesce(exam_at, '2027-01-09 03:00+00'), marks_obtained = 80, total_marks = 100, admission_deadline = '2027-01-20'";
    case "failed":
      return "exam_at = coalesce(exam_at, '2027-01-09 03:00+00'), marks_obtained = 30, total_marks = 100";
    case "admitted":
      return "admission_no = 'D-0001', admitted_at = now()";
    case "cancelled":
      return "cancel_reason = 'test'";
    case "pending":
      return "staff_note = staff_note";
  }
}

let counter = 0;

/** A complete, valid application as the form would send it. The student's name is unique. */
export function validApplication(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  counter += 1;
  return {
    admission_type: "new",
    residency: "residential",
    department_id: DEPARTMENTS.kitab,
    class_level_id: CLASSES.ibtedayi,
    student_name: `পরীক্ষার্থী ${counter}`,
    date_of_birth: "2015-03-14",
    birth_reg_no: "20151234567890123",
    father_name: "পিতার নাম",
    father_occupation: "কৃষক",
    mother_name: "মাতার নাম",
    mother_occupation: null,
    guardian_name: "পিতার নাম",
    guardian_relation: "পিতা",
    guardian_mobile: "01712345678",
    whatsapp: "01812345678",
    email: "Guardian@Example.com",
    perm_address: "গ্রাম: উত্তরপাড়া",
    perm_post_office: "উত্তরপাড়া",
    perm_upazila: "সাভার",
    perm_district: "ঢাকা",
    perm_division: "ঢাকা",
    pres_address: "৬৭/১ হরিরামপুর",
    pres_post_office: "মিরপুর",
    pres_upazila: "মিরপুর",
    pres_district: "ঢাকা",
    pres_division: "ঢাকা",
    prev_institution: null,
    prev_institution_address: null,
    last_class_studied: null,
    last_exam_result: null,
    photo_path: null,
    student_pledge: true,
    guardian_pledge: true,
    ...overrides,
  };
}

/**
 * One database per test file, loaded from the template, and one rolled-back transaction per test.
 * Call at the top level of a test file.
 */
export function setupTestDb(): () => Db {
  let db: Db | undefined;

  beforeAll(async () => {
    const tar = readFileSync(inject("dbTemplatePath"));
    const pg = await PGlite.create({ loadDataDir: new Blob([tar]) });
    db = new Db(pg);
  });
  afterAll(async () => {
    await db?.pg.close();
  });
  beforeEach(async () => {
    await db!.pg.exec("begin");
  });
  afterEach(async () => {
    await db!.pg.exec("rollback");
  });

  return () => {
    if (!db) throw new Error("setupTestDb(): the database is not ready");
    return db;
  };
}
