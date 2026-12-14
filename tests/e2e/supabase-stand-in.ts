// A local stand-in for the Supabase project, for the end-to-end test of the admission form only
// (owner, 2026-12-13: "it lives only under tests/, no app code imports it, nothing of it ships").
//
// It answers the few calls the public pages make, over HTTP, the way PostgREST and Storage do:
//   POST   /rest/v1/rpc/public_config | submit_application | application_by_token
//   POST   /storage/v1/object/<bucket>/<path>      (upload; kept in memory)
//   GET    /storage/v1/object/<bucket>/<path>      (download, for the PDFs)
//   POST   /rest/v1/email_log                      (insert, as the server logs each email)
//   DELETE /storage/v1/object/<bucket>             ({ prefixes: [...] })
//   GET    /__test/last-application                (for the test's checks)
//   POST   /__test/registration                    ({ open: boolean }: closes or reopens it)
//   GET    /__test/email-log                       (the email log, newest first)
//   GET    /__test/auth-links?email=…              (the latest invitation or reset link's token)
//   POST   /__test/staff                           ({ email, role, name }: a member with a password
//                                                   made up here and returned, no authenticator yet)
//   POST   /__test/exam-today                      ({ count }: that many pending sample applications
//                                                   with an email get today's exam, 09:00 Dhaka;
//                                                   returns their id, reg_no, name and mobile)
// plus, for the admin (Phase 5): Supabase Auth (./stand-in-auth.ts: sign-in, TOTP, emailed links,
// the admin API) and PostgREST's table and RPC calls (./stand-in-rest.ts) as the caller's role,
// so the real grants and RLS decide. One super admin is there from the start, without an
// authenticator: super@stand-in.test, with a password made up at each start and given to the
// tests at GET /__test/super (no fixed credential in the repository).
// and on STAND_IN_SMTP_PORT (default 54398) an SMTP server that refuses every password, to run
// the app against a wrong SMTP password (SMTP_HOST=127.0.0.1 SMTP_PORT=54398 SMTP_SECURE=false);
// behind them a PGlite database built from the real migrations, with registration open in this
// copy only. The public calls run as service_role, as the server's secret key does.
//
// Run from the project folder: npx tsx tests/e2e/supabase-stand-in.ts   (port: STAND_IN_PORT,
// default 54399; STAND_IN_SAMPLES=200 adds 200 sample applications, ./sample-applications.ts)
// Then build and start the app with NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54399, a dummy
// SUPABASE_SECRET_KEY and Cloudflare's Turnstile testing keys (tests/e2e/apply.spec.ts says how).
import { readdirSync, readFileSync } from "node:fs";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import net from "node:net";
import path from "node:path";

import { randomBytes } from "node:crypto";

import { PGlite } from "@electric-sql/pglite";

import { seedSampleApplications } from "./sample-applications";
import { addUser, handleAuth, links } from "./stand-in-auth";
import { handleRest } from "./stand-in-rest";

// The package is CommonJS (no top-level await, no import.meta): paths from the project folder.
const ROOT = process.cwd();
const PORT = Number(process.env.STAND_IN_PORT ?? 54399);
const FUNCTIONS = new Set(["public_config", "submit_application", "application_by_token"]);

let db: PGlite;

/** The seeded super admin: test-only values for this local copy. */
const SUPER = { email: "super@stand-in.test", secret: `Sa1!${randomBytes(12).toString("base64url")}`, name: "সুপার পরীক্ষা" };

async function boot() {
  db = await PGlite.create();
  await db.exec(readFileSync(path.join(ROOT, "tests/db/supabase-shim.sql"), "utf8"));
  const dir = path.join(ROOT, "supabase/migrations");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    await db.exec(readFileSync(path.join(dir, file), "utf8"));
  }
  await db.exec(`update public.settings set registration_open = true, session_label = '২০২৭';`);
  const u = addUser(SUPER.email, SUPER.secret);
  await db.query("insert into auth.users (id, email) values ($1, $2)", [u.id, u.email]);
  await db.query("insert into public.staff (user_id, full_name, role) values ($1, $2, 'super_admin')", [u.id, SUPER.name]);
  // Phase 6: STAND_IN_SAMPLES=200 fills this in-memory copy with sample applications.
  const samples = Number(process.env.STAND_IN_SAMPLES ?? 0);
  if (samples > 0) console.log(`seeded ${await seedSampleApplications(db, Math.min(samples, 1000))} sample applications`);
}

const authDb = {
  createUser: (id: string, email: string) => serial(() => db.query("insert into auth.users (id, email) values ($1, $2)", [id, email])).then(() => undefined),
  deleteUser: (id: string) => serial(() => db.query("delete from auth.users where id = $1", [id])).then(() => undefined),
};

const photos = new Map<string, Buffer>();
// PGlite is one connection: one call at a time.
let queue: Promise<unknown> = Promise.resolve();
const serial = <T>(fn: () => Promise<T>): Promise<T> => {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
};

async function asService<T>(sql: string, params: unknown[]): Promise<T[]> {
  return serial(() =>
    db.transaction(async (tx) => {
      await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role: "service_role" })]);
      await tx.exec("set local role service_role");
      return (await tx.query<T>(sql, params)).rows;
    }),
  );
}

async function body(req: IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  return Buffer.concat(chunks);
}

function send(res: ServerResponse, status: number, data: unknown) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(data));
}

async function rpc(name: string, args: Record<string, unknown>): Promise<unknown> {
  if (name === "submit_application") {
    return asService("select * from public.submit_application($1::jsonb)", [JSON.stringify(args.p)]);
  }
  if (name === "application_by_token") {
    return (await asService<{ r: unknown }>("select public.application_by_token($1) as r", [args.p_token]))[0]?.r ?? null;
  }
  return (await asService<{ r: unknown }>("select public.public_config() as r", []))[0]?.r ?? null;
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", `http://${req.headers.host}`);
    const fn = url.pathname.match(/^\/rest\/v1\/rpc\/([a-z_]+)$/)?.[1];
    if (req.method === "POST" && fn && FUNCTIONS.has(fn)) {
      const raw = (await body(req)).toString("utf8");
      try {
        send(res, 200, await rpc(fn, raw ? JSON.parse(raw) : {}));
      } catch (e) {
        const err = e as { code?: string; message?: string };
        send(res, err.code === "23505" ? 409 : 400, { code: err.code ?? "P0001", message: err.message ?? "error", details: null, hint: null });
      }
      return;
    }
    // Signed URLs (Phase 6: the admin's photos). Signing needs the secret key; the token here is
    // only a marker, as nothing but the test reads this copy.
    const sign = url.pathname.match(/^\/storage\/v1\/object\/sign\/([^/]+)(?:\/(.+))?$/);
    if (sign && req.method === "POST" && !sign[2]) {
      if (req.headers.authorization !== "Bearer stand-in") return send(res, 403, { statusCode: "403", error: "unauthorized", message: "secret key needed" });
      const { paths = [] } = JSON.parse((await body(req)).toString("utf8") || "{}") as { paths?: string[] };
      send(
        res,
        200,
        paths.map((p) => ({ path: p, signedURL: photos.has(`${sign[1]}/${p}`) ? `/object/sign/${sign[1]}/${p}?token=stand-in-signed` : null, error: photos.has(`${sign[1]}/${p}`) ? null : "not_found" })),
      );
      return;
    }
    if (sign && req.method === "GET" && sign[2]) {
      const bytes = url.searchParams.get("token") === "stand-in-signed" ? photos.get(`${sign[1]}/${decodeURIComponent(sign[2])}`) : undefined;
      if (!bytes) return send(res, 404, { statusCode: "404", error: "not_found", message: "Object not found" });
      res.writeHead(200, { "content-type": "image/jpeg" });
      res.end(bytes);
      return;
    }
    const object = url.pathname.match(/^\/storage\/v1\/object\/([^/]+)(?:\/(.+))?$/);
    if (object && req.method === "POST" && object[2]) {
      const bytes = await body(req);
      photos.set(`${object[1]}/${object[2]}`, bytes);
      send(res, 200, { Id: crypto.randomUUID(), Key: `${object[1]}/${object[2]}` });
      return;
    }
    if (object && req.method === "GET" && object[2]) {
      const bytes = photos.get(`${object[1]}/${object[2]}`);
      if (!bytes) return send(res, 404, { statusCode: "404", error: "not_found", message: "Object not found" });
      res.writeHead(200, { "content-type": "image/jpeg" });
      res.end(bytes);
      return;
    }
    if (req.method === "POST" && url.pathname === "/rest/v1/email_log") {
      // As service_role, so the insert-only grant of the real migrations is what is tested.
      const raw = JSON.parse((await body(req)).toString("utf8") || "{}") as Record<string, unknown> | Record<string, unknown>[];
      for (const row of Array.isArray(raw) ? raw : [raw]) {
        await asService(
          `insert into public.email_log (application_id, to_email, kind, status, error, sent_by)
           select application_id, to_email, kind, status, error, sent_by
             from json_populate_record(null::public.email_log, $1::json)`,
          [JSON.stringify(row)],
        );
      }
      res.writeHead(201);
      res.end();
      return;
    }
    if (req.method === "GET" && url.pathname === "/__test/email-log") {
      const rows = (await serial(() => db.query("select kind, status, error, to_email, application_id from public.email_log order by id desc"))).rows;
      send(res, 200, rows);
      return;
    }
    if (object && req.method === "DELETE" && !object[2]) {
      const { prefixes = [] } = JSON.parse((await body(req)).toString("utf8") || "{}") as { prefixes?: string[] };
      for (const p of prefixes) photos.delete(`${object[1]}/${p}`);
      send(res, 200, prefixes.map((name) => ({ name })));
      return;
    }
    if (req.method === "GET" && url.pathname === "/__test/super") {
      send(res, 200, { email: SUPER.email, secret: SUPER.secret });
      return;
    }
    if (req.method === "POST" && url.pathname === "/__test/staff") {
      // Phase 6's role checks: a member of each role without walking the invitation (admin.spec
      // proves that path). The password exists only in this process and the test that asked.
      const { email, role, name } = JSON.parse((await body(req)).toString("utf8") || "{}") as { email?: string; role?: string; name?: string };
      if (!email || !role) return send(res, 400, { message: "email and role" });
      const secret = `Sm1!${randomBytes(12).toString("base64url")}`;
      const u = addUser(email, secret);
      await serial(async () => {
        await db.query("insert into auth.users (id, email) values ($1, $2)", [u.id, u.email]);
        await db.query("insert into public.staff (user_id, full_name, role) values ($1, $2, $3::public.staff_role)", [u.id, name ?? role, role]);
      });
      send(res, 200, { email: u.email, secret });
      return;
    }
    if (req.method === "POST" && url.pathname === "/__test/exam-today") {
      // Phase 7's exam day starts from scheduled applications (Phase 6's spec proves scheduling).
      const { count } = JSON.parse((await body(req)).toString("utf8") || "{}") as { count?: number };
      const rows = (
        await serial(() =>
          db.query(
            `update public.applications a
                set status = 'exam_scheduled',
                    exam_at = ((now() at time zone 'Asia/Dhaka')::date + time '09:00') at time zone 'Asia/Dhaka',
                    exam_venue = 'মাদরাসা ভবন'
              where a.id in (select id from public.applications
                              where status = 'pending' and email is not null and admission_type = 'new'
                              order by reg_no limit $1)
          returning a.id, a.reg_no, a.student_name, a.guardian_mobile`,
            [Math.max(1, Math.min(20, count ?? 3))],
          ),
        )
      ).rows as { reg_no: string }[];
      send(res, 200, rows.sort((x, y) => x.reg_no.localeCompare(y.reg_no)));
      return;
    }
    if (req.method === "GET" && url.pathname === "/__test/auth-links") {
      const email = (url.searchParams.get("email") ?? "").toLowerCase();
      send(res, 200, links.filter((l) => l.email === email).at(-1) ?? null);
      return;
    }
    if (url.pathname.startsWith("/auth/v1/") || url.pathname.startsWith("/rest/v1/")) {
      const raw = (await body(req)).toString("utf8");
      if (await handleAuth(req, res, url, raw, authDb)) return;
      if (await handleRest(req, res, url, raw, db, serial)) return;
    }
    if (req.method === "POST" && url.pathname === "/__test/registration") {
      const { open } = JSON.parse((await body(req)).toString("utf8") || "{}") as { open?: boolean };
      await serial(() => db.query("update public.settings set registration_open = $1 where id", [open === true]));
      send(res, 200, { open: open === true });
      return;
    }
    if (req.method === "GET" && url.pathname === "/__test/last-application") {
      const row = (
        await serial(() =>
          db.query(
            `select a.id, a.reg_no, a.student_name, a.guardian_mobile, a.whatsapp, a.email, a.date_of_birth::text as date_of_birth,
                    a.photo_path, a.pres_address, d.name as department, c.name as class_level
               from public.applications a
               join public.departments d on d.id = a.department_id
               left join public.class_levels c on c.id = a.class_level_id
              order by a.created_at desc limit 1`,
          ),
        )
      ).rows[0];
      send(res, 200, { application: row ?? null, photos: [...photos.entries()].map(([k, v]) => [k, v.length]) });
      return;
    }
    send(res, 404, { message: "not part of the stand-in" });
  } catch (e) {
    // The message only (sample data here, never a real applicant's), so a failure has a cause.
    console.error(`stand-in error on ${req.method} ${req.url?.split("?")[0]}: ${(e as Error).message}`);
    send(res, 500, { message: "stand-in error" });
  }
});

// The hosting's answer to a wrong password, and nothing else.
const smtp = net.createServer((socket) => {
  socket.write("220 stand-in ESMTP\r\n");
  socket.on("data", (d) => {
    const line = d.toString();
    if (/^(EHLO|HELO)/i.test(line)) socket.write("250-stand-in\r\n250 AUTH PLAIN LOGIN\r\n");
    else if (/^AUTH/i.test(line)) socket.write("535 5.7.8 Authentication failed\r\n");
    else if (/^QUIT/i.test(line)) socket.end("221 bye\r\n");
    else socket.write("250 ok\r\n");
  });
  socket.on("error", () => undefined);
});

boot().then(
  () => {
    server.listen(PORT, "127.0.0.1", () => console.log(`supabase stand-in on http://127.0.0.1:${PORT}`));
    const smtpPort = Number(process.env.STAND_IN_SMTP_PORT ?? 54398);
    smtp.listen(smtpPort, "127.0.0.1", () => console.log(`refusing SMTP on 127.0.0.1:${smtpPort}`));
  },
  (e: Error) => {
    console.error(`stand-in failed to start: ${e.message}`);
    process.exit(1);
  },
);
