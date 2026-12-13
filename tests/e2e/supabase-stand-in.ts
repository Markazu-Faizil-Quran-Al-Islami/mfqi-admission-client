// A local stand-in for the Supabase project, for the end-to-end test of the admission form only
// (owner, 2026-12-13: "it lives only under tests/, no app code imports it, nothing of it ships").
//
// It answers the few calls the public pages make, over HTTP, the way PostgREST and Storage do:
//   POST   /rest/v1/rpc/public_config | submit_application | application_by_token
//   POST   /storage/v1/object/<bucket>/<path>      (upload; kept in memory)
//   DELETE /storage/v1/object/<bucket>             ({ prefixes: [...] })
//   GET    /__test/last-application                (for the test's checks)
//   POST   /__test/registration                    ({ open: boolean }: closes or reopens it)
// behind them a PGlite database built from the real migrations, with registration open in this
// copy only. Every call runs as service_role, as the server's secret key does.
//
// Run from the project folder: npx tsx tests/e2e/supabase-stand-in.ts   (port: STAND_IN_PORT,
// default 54399)
// Then build and start the app with NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54399, a dummy
// SUPABASE_SECRET_KEY and Cloudflare's Turnstile testing keys (tests/e2e/apply.spec.ts says how).
import { readdirSync, readFileSync } from "node:fs";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import path from "node:path";

import { PGlite } from "@electric-sql/pglite";

// The package is CommonJS (no top-level await, no import.meta): paths from the project folder.
const ROOT = process.cwd();
const PORT = Number(process.env.STAND_IN_PORT ?? 54399);
const FUNCTIONS = new Set(["public_config", "submit_application", "application_by_token"]);

let db: PGlite;

async function boot() {
  db = await PGlite.create();
  await db.exec(readFileSync(path.join(ROOT, "tests/db/supabase-shim.sql"), "utf8"));
  const dir = path.join(ROOT, "supabase/migrations");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    await db.exec(readFileSync(path.join(dir, file), "utf8"));
  }
  await db.exec(`update public.settings set registration_open = true, session_label = '২০২৭';`);
}

const photos = new Map<string, number>();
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
    const object = url.pathname.match(/^\/storage\/v1\/object\/([^/]+)(?:\/(.+))?$/);
    if (object && req.method === "POST" && object[2]) {
      const bytes = await body(req);
      photos.set(`${object[1]}/${object[2]}`, bytes.length);
      send(res, 200, { Id: crypto.randomUUID(), Key: `${object[1]}/${object[2]}` });
      return;
    }
    if (object && req.method === "DELETE" && !object[2]) {
      const { prefixes = [] } = JSON.parse((await body(req)).toString("utf8") || "{}") as { prefixes?: string[] };
      for (const p of prefixes) photos.delete(`${object[1]}/${p}`);
      send(res, 200, prefixes.map((name) => ({ name })));
      return;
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
            `select a.reg_no, a.student_name, a.guardian_mobile, a.whatsapp, a.email, a.date_of_birth::text as date_of_birth,
                    a.photo_path, a.pres_address, d.name as department, c.name as class_level
               from public.applications a
               join public.departments d on d.id = a.department_id
               left join public.class_levels c on c.id = a.class_level_id
              order by a.created_at desc limit 1`,
          ),
        )
      ).rows[0];
      send(res, 200, { application: row ?? null, photos: [...photos.entries()] });
      return;
    }
    send(res, 404, { message: "not part of the stand-in" });
  } catch {
    send(res, 500, { message: "stand-in error" });
  }
});

boot().then(
  () => server.listen(PORT, "127.0.0.1", () => console.log(`supabase stand-in on http://127.0.0.1:${PORT}`)),
  (e: Error) => {
    console.error(`stand-in failed to start: ${e.message}`);
    process.exit(1);
  },
);
