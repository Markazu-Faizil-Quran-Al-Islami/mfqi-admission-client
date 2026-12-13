// The stand-in's PostgREST, only as far as the admin uses it: select with columns, filters
// (eq, neq, gt, gte, lt, lte, like, ilike, is, in), order, limit, offset and an exact count;
// insert, update and delete with or without the rows back; and RPC calls. Every statement runs
// in a transaction with the role and JWT claims Supabase would set, so the real grants and RLS of
// the migrations decide. Test code only.
import type { IncomingMessage, ServerResponse } from "node:http";

import type { PGlite, Transaction } from "@electric-sql/pglite";

import { verifyJwt } from "./stand-in-auth";

const TABLES = new Set(["settings", "departments", "class_levels", "staff", "applications", "email_log", "audit_log"]);
const IDENT = /^[a-z_][a-z0-9_]*$/;
const RESERVED = new Set(["select", "order", "limit", "offset", "on_conflict", "columns"]);
const OPS: Record<string, string> = { eq: "=", neq: "<>", gt: ">", gte: ">=", lt: "<", lte: "<=", like: "like", ilike: "ilike" };

type Serial = <T>(fn: () => Promise<T>) => Promise<T>;
type Role = { role: "anon" | "authenticated" | "service_role"; claims: Record<string, unknown> };

class BadRequest extends Error {}

/** Who is calling: the secret key, a signed-in user's token, or nobody. */
export function roleOf(req: IncomingMessage): Role {
  const token = (req.headers.authorization ?? "").replace(/^Bearer /, "");
  if (token === "stand-in") return { role: "service_role", claims: { role: "service_role" } };
  const claims = verifyJwt(token);
  if (claims) return { role: "authenticated", claims };
  return { role: "anon", claims: { role: "anon" } };
}

async function asRole<T>(db: PGlite, serial: Serial, who: Role, fn: (tx: Transaction) => Promise<T>): Promise<T> {
  return serial(() =>
    db.transaction(async (tx) => {
      await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(who.claims)]);
      await tx.exec(`set local role ${who.role}`);
      return fn(tx);
    }),
  );
}

function where(url: URL, params: unknown[], alias = ""): string {
  const parts: string[] = [];
  for (const [key, value] of url.searchParams) {
    if (RESERVED.has(key)) continue;
    if (!IDENT.test(key)) throw new BadRequest(`bad column ${key}`);
    const col = alias ? `${alias}.${key}` : key;
    const dot = value.indexOf(".");
    const op = value.slice(0, dot);
    const arg = value.slice(dot + 1);
    if (op === "is") {
      if (!["null", "true", "false"].includes(arg)) throw new BadRequest("bad is");
      parts.push(`${col} is ${arg}`);
    } else if (op === "in") {
      const items = arg.replace(/^\(|\)$/g, "").split(",").map((s) => s.replace(/^"|"$/g, ""));
      const marks = items.map((item) => (params.push(item), `$${params.length}`));
      parts.push(marks.length ? `${col} in (${marks.join(", ")})` : "false");
    } else if (OPS[op]) {
      params.push(op.endsWith("like") ? arg.replace(/\*/g, "%") : arg);
      parts.push(`${col} ${OPS[op]} $${params.length}`);
    } else throw new BadRequest(`bad operator ${op}`);
  }
  return parts.length ? ` where ${parts.join(" and ")}` : "";
}

function columns(select: string | null): string {
  if (!select || select === "*") return "*";
  const cols = select.split(",").map((c) => c.trim());
  for (const c of cols) if (!IDENT.test(c)) throw new BadRequest(`bad select ${c}`);
  return cols.join(", ");
}

function orderBy(url: URL): string {
  const order = url.searchParams.get("order");
  if (!order) return "";
  return ` order by ${order
    .split(",")
    .map((part) => {
      const [col, dir = "asc", nulls] = part.split(".");
      if (!IDENT.test(col) || !["asc", "desc"].includes(dir)) throw new BadRequest("bad order");
      return `${col} ${dir}${nulls === "nullsfirst" ? " nulls first" : nulls === "nullslast" ? " nulls last" : ""}`;
    })
    .join(", ")}`;
}

function paging(url: URL, params: unknown[]): string {
  let sql = "";
  for (const key of ["limit", "offset"]) {
    const v = url.searchParams.get(key);
    if (v === null) continue;
    if (!/^\d+$/.test(v)) throw new BadRequest(`bad ${key}`);
    params.push(Number(v));
    sql += ` ${key} $${params.length}`;
  }
  return sql;
}

function rowsReply(req: IncomingMessage, res: ServerResponse, rows: unknown[], status = 200, total?: number) {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (total !== undefined) headers["content-range"] = `${rows.length ? `0-${rows.length - 1}` : "*"}/${total}`;
  if ((req.headers.accept ?? "").includes("vnd.pgrst.object")) {
    if (rows.length !== 1) {
      res.writeHead(406, headers);
      res.end(JSON.stringify({ code: "PGRST116", message: "JSON object requested, multiple (or no) rows returned", details: `${rows.length} rows`, hint: null }));
      return;
    }
    res.writeHead(status, headers);
    res.end(JSON.stringify(rows[0]));
    return;
  }
  res.writeHead(status, headers);
  res.end(req.method === "HEAD" ? "" : JSON.stringify(rows));
}

function errorReply(res: ServerResponse, e: unknown) {
  const err = e as { code?: string; message?: string };
  const status = e instanceof BadRequest ? 400 : err.code === "42501" ? 403 : err.code === "23505" ? 409 : err.code === "PGRST116" ? 406 : 400;
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify({ code: err.code ?? "PGRST100", message: err.message ?? "error", details: null, hint: null }));
}

const asJson = (sql: string) => `select coalesce(json_agg(t), '[]'::json) as rows from (${sql}) t`;

/** Handles /rest/v1/<table> and /rest/v1/rpc/<name>; false when it is not one of them. */
export async function handleRest(req: IncomingMessage, res: ServerResponse, url: URL, raw: string, db: PGlite, serial: Serial): Promise<boolean> {
  const rpc = url.pathname.match(/^\/rest\/v1\/rpc\/([a-z_]+)$/)?.[1];
  const table = url.pathname.match(/^\/rest\/v1\/([a-z_]+)$/)?.[1];
  if (!rpc && !(table && TABLES.has(table))) return false;
  const who = roleOf(req);
  const prefer = req.headers.prefer ?? "";
  try {
    if (rpc) {
      const args = (raw ? JSON.parse(raw) : {}) as Record<string, unknown>;
      const params: unknown[] = [];
      const named = Object.entries(args).map(([k, v]) => {
        if (!IDENT.test(k)) throw new BadRequest("bad argument");
        params.push(v !== null && typeof v === "object" ? JSON.stringify(v) : v);
        return `${k} => $${params.length}`;
      });
      const out = await asRole(db, serial, who, async (tx) => {
        const kind = (await tx.query<{ t: string }>("select prorettype::regtype::text as t from pg_proc where proname = $1 and pronamespace = 'public'::regnamespace", [rpc])).rows[0];
        if (!kind) throw Object.assign(new Error("function not found"), { code: "PGRST202" });
        if (kind.t === "void") {
          await tx.query(`select public.${rpc}(${named.join(", ")})`, params);
          return null;
        }
        return (await tx.query<{ r: unknown }>(`select to_jsonb(public.${rpc}(${named.join(", ")})) as r`, params)).rows[0]?.r ?? null;
      });
      res.writeHead(out === null ? 204 : 200, { "content-type": "application/json" });
      res.end(out === null ? "" : JSON.stringify(out));
      return true;
    }

    const t = table as string;
    const params: unknown[] = [];
    if (req.method === "GET" || req.method === "HEAD") {
      const filter = where(url, params);
      const base = `select ${columns(url.searchParams.get("select"))} from public.${t}${filter}`;
      const sql = `${base}${orderBy(url)}${paging(url, params)}`;
      const { rows, total } = await asRole(db, serial, who, async (tx) => {
        const r = (await tx.query<{ rows: unknown[] }>(asJson(sql), params)).rows[0].rows;
        const count = prefer.includes("count=exact")
          ? Number((await tx.query<{ n: number }>(`select count(*)::int as n from public.${t}${filter}`, params.slice(0, (filter.match(/\$/g) ?? []).length))).rows[0].n)
          : undefined;
        return { rows: r, total: count };
      });
      rowsReply(req, res, rows, 200, total);
      return true;
    }

    const back = prefer.includes("return=representation");
    const returning = back ? ` returning ${columns(url.searchParams.get("select"))}` : "";
    let sql: string;
    if (req.method === "POST") {
      const body = JSON.parse(raw || "{}") as Record<string, unknown> | Record<string, unknown>[];
      const list = Array.isArray(body) ? body : [body];
      const keys = Object.keys(list[0] ?? {});
      for (const k of keys) if (!IDENT.test(k)) throw new BadRequest("bad column");
      params.push(JSON.stringify(list));
      sql = `insert into public.${t} (${keys.join(", ")}) select ${keys.join(", ")} from json_populate_recordset(null::public.${t}, $1::json)${returning}`;
    } else if (req.method === "PATCH") {
      const body = JSON.parse(raw || "{}") as Record<string, unknown>;
      const keys = Object.keys(body);
      for (const k of keys) if (!IDENT.test(k)) throw new BadRequest("bad column");
      params.push(JSON.stringify(body));
      const filter = where(url, params, "x");
      sql = `update public.${t} as x set ${keys.map((k) => `${k} = r.${k}`).join(", ")} from json_populate_record(null::public.${t}, $1::json) r${filter}${back ? ` returning x.*` : ""}`;
    } else if (req.method === "DELETE") {
      sql = `delete from public.${t}${where(url, params)}${returning}`;
    } else throw new BadRequest("method");

    const rows = await asRole(db, serial, who, async (tx) => {
      if (!back) {
        await tx.query(sql, params);
        return [];
      }
      return (await tx.query<{ rows: unknown[] }>(`with w as (${sql}) select coalesce(json_agg(w), '[]'::json) as rows from w`, params)).rows[0].rows;
    });
    if (!back) {
      res.writeHead(req.method === "POST" ? 201 : 204);
      res.end();
      return true;
    }
    rowsReply(req, res, rows, req.method === "POST" ? 201 : 200);
    return true;
  } catch (e) {
    errorReply(res, e);
    return true;
  }
}
