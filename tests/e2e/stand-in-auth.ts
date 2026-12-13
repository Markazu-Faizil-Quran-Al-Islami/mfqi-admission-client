// The stand-in's Supabase Auth (GoTrue), only as far as the admin uses it: password sign-in,
// refresh, the user, sign-out, TOTP factors (enroll, challenge, verify, unenroll), the emailed
// one-time links (invite, recovery: kept for the test to read at /__test/auth-links instead of
// mailed), updating the password, and the admin API with the secret key (invite, list, ban,
// delete). Tokens are HS256 JWTs signed with a test-only secret; as with HS256 projects, the app's
// getClaims() then asks GET /auth/v1/user, which checks the session still exists.
// Test code only: nothing here ships or is imported by the app.
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";

import { base32Secret, totpMatches } from "./totp";

const JWT_SECRET = "stand-in-jwt-secret-for-tests-only";
const TTL = 3600;

type Factor = { id: string; status: "verified" | "unverified"; secret: string; friendly_name: string; created_at: string };
export type AuthUser = {
  id: string;
  email: string;
  password: string | null;
  banned_until: string | null;
  factors: Factor[];
  user_metadata: Record<string, unknown>;
  created_at: string;
};
type Session = { id: string; userId: string; aal: "aal1" | "aal2"; amr: { method: string; timestamp: number }[] };

export const users = new Map<string, AuthUser>();
const sessions = new Map<string, Session>();
const refreshTokens = new Map<string, string>(); // token → session id
const challenges = new Map<string, string>(); // challenge → factor id
export const links: { email: string; type: "invite" | "recovery"; token_hash: string; redirect_to: string | null }[] = [];

const b64 = (s: string | Buffer) => Buffer.from(s).toString("base64url");

function sign(claims: Record<string, unknown>): string {
  const head = b64(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = b64(JSON.stringify(claims));
  return `${head}.${body}.${createHmac("sha256", JWT_SECRET).update(`${head}.${body}`).digest("base64url")}`;
}

/** The claims of a token this stand-in signed and that has not expired; null otherwise. */
export function verifyJwt(token: string): Record<string, unknown> | null {
  const [head, body, sig] = token.split(".");
  if (!head || !body || !sig) return null;
  if (createHmac("sha256", JWT_SECRET).update(`${head}.${body}`).digest("base64url") !== sig) return null;
  const claims = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Record<string, unknown>;
  if (typeof claims.exp !== "number" || claims.exp * 1000 < Date.now()) return null;
  return claims;
}

export const strong = (p: string) =>
  p.length >= 12 && /[a-z]/.test(p) && /[A-Z]/.test(p) && /[0-9]/.test(p) && /[^A-Za-z0-9]/.test(p);

function publicUser(u: AuthUser) {
  return {
    id: u.id,
    aud: "authenticated",
    role: "authenticated",
    email: u.email,
    email_confirmed_at: u.created_at,
    confirmed_at: u.created_at,
    phone: "",
    app_metadata: { provider: "email", providers: ["email"] },
    user_metadata: u.user_metadata,
    identities: [],
    created_at: u.created_at,
    updated_at: u.created_at,
    banned_until: u.banned_until ?? undefined,
    factors: u.factors.map((f) => ({
      id: f.id,
      friendly_name: f.friendly_name,
      factor_type: "totp",
      status: f.status,
      created_at: f.created_at,
      updated_at: f.created_at,
    })),
  };
}

function issue(s: Session) {
  const u = users.get(s.userId)!;
  const now = Math.floor(Date.now() / 1000);
  const access_token = sign({
    aud: "authenticated",
    iat: now,
    exp: now + TTL,
    sub: u.id,
    email: u.email,
    role: "authenticated",
    aal: s.aal,
    amr: s.amr,
    session_id: s.id,
    is_anonymous: false,
  });
  const refresh_token = randomBytes(16).toString("hex");
  refreshTokens.set(refresh_token, s.id);
  return { access_token, token_type: "bearer", expires_in: TTL, expires_at: now + TTL, refresh_token, user: publicUser(u) };
}

const banned = (u: AuthUser) => Boolean(u.banned_until && Date.parse(u.banned_until) > Date.now());

function endSessions(userId: string) {
  for (const [id, s] of sessions) if (s.userId === userId) sessions.delete(id);
}

type Reply = (status: number, data?: unknown) => void;
const fail = (reply: Reply, status: number, code: string, msg: string) => reply(status, { code: status, error_code: code, msg, message: msg });

/** The session behind a bearer token, if the token is valid and its session still exists. */
function sessionOf(req: IncomingMessage): { s: Session; u: AuthUser } | null {
  const token = (req.headers.authorization ?? "").replace(/^Bearer /, "");
  const claims = verifyJwt(token);
  const s = claims && sessions.get(String(claims.session_id));
  const u = s && users.get(s.userId);
  return s && u ? { s, u } : null;
}

const isService = (req: IncomingMessage) => (req.headers.authorization ?? "") === "Bearer stand-in";

export type AuthDb = {
  createUser: (id: string, email: string) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
};

export function addUser(email: string, password: string | null, metadata: Record<string, unknown> = {}): AuthUser {
  const u: AuthUser = {
    id: randomUUID(),
    email: email.toLowerCase(),
    password,
    banned_until: null,
    factors: [],
    user_metadata: metadata,
    created_at: new Date().toISOString(),
  };
  users.set(u.id, u);
  return u;
}

const byEmail = (email: string) => [...users.values()].find((u) => u.email === email.toLowerCase());

/** Handles /auth/v1/*; false when the path is not an Auth path. */
export async function handleAuth(req: IncomingMessage, res: ServerResponse, url: URL, raw: string, db: AuthDb): Promise<boolean> {
  if (!url.pathname.startsWith("/auth/v1/")) return false;
  const reply: Reply = (status, data) => {
    res.writeHead(status, { "content-type": "application/json", "x-supabase-api-version": "2024-01-01" });
    res.end(data === undefined ? "" : JSON.stringify(data));
  };
  const p = url.pathname.slice("/auth/v1".length);
  const body = (raw ? JSON.parse(raw) : {}) as Record<string, unknown>;
  const m = req.method;

  if (m === "POST" && p === "/token") {
    const grant = url.searchParams.get("grant_type");
    if (grant === "password") {
      const u = byEmail(String(body.email ?? ""));
      if (!u || !u.password || u.password !== body.password) return fail(reply, 400, "invalid_credentials", "Invalid login credentials"), true;
      if (banned(u)) return fail(reply, 400, "user_banned", "User is banned"), true;
      const s: Session = { id: randomUUID(), userId: u.id, aal: "aal1", amr: [{ method: "password", timestamp: Math.floor(Date.now() / 1000) }] };
      sessions.set(s.id, s);
      return reply(200, issue(s)), true;
    }
    if (grant === "refresh_token") {
      const sid = refreshTokens.get(String(body.refresh_token ?? ""));
      const s = sid ? sessions.get(sid) : undefined;
      const u = s ? users.get(s.userId) : undefined;
      if (!s || !u || banned(u)) return fail(reply, 400, "refresh_token_not_found", "Invalid Refresh Token"), true;
      refreshTokens.delete(String(body.refresh_token));
      return reply(200, issue(s)), true;
    }
    return fail(reply, 400, "validation_failed", "unsupported grant"), true;
  }

  if (p === "/user" && m === "GET") {
    const who = sessionOf(req);
    if (!who) return fail(reply, 403, "session_not_found", "Session not found"), true;
    return reply(200, publicUser(who.u)), true;
  }
  if (p === "/user" && m === "PUT") {
    const who = sessionOf(req);
    if (!who) return fail(reply, 403, "session_not_found", "Session not found"), true;
    const password = String(body.password ?? "");
    if (password) {
      if (password === who.u.password) return fail(reply, 422, "same_password", "New password should be different"), true;
      if (!strong(password)) return fail(reply, 422, "weak_password", "Password is too weak"), true;
      who.u.password = password;
    }
    return reply(200, publicUser(who.u)), true;
  }
  if (p === "/logout" && m === "POST") {
    const who = sessionOf(req);
    if (who) {
      if (url.searchParams.get("scope") === "local") sessions.delete(who.s.id);
      else endSessions(who.u.id);
    }
    return reply(204), true;
  }

  if (p === "/factors" && m === "POST") {
    const who = sessionOf(req);
    if (!who) return fail(reply, 403, "session_not_found", "Session not found"), true;
    const f: Factor = { id: randomUUID(), status: "unverified", secret: base32Secret(), friendly_name: String(body.friendly_name ?? ""), created_at: new Date().toISOString() };
    who.u.factors.push(f);
    const uri = `otpauth://totp/${encodeURIComponent(String(body.issuer ?? "stand-in"))}:${encodeURIComponent(who.u.email)}?secret=${f.secret}`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#fff"/><rect x="2" y="2" width="6" height="6" fill="#000"/></svg>`;
    return reply(200, { id: f.id, type: "totp", friendly_name: f.friendly_name, totp: { qr_code: svg, secret: f.secret, uri } }), true;
  }
  const factor = p.match(/^\/factors\/([0-9a-f-]+)(?:\/(challenge|verify))?$/);
  if (factor) {
    const who = sessionOf(req);
    if (!who) return fail(reply, 403, "session_not_found", "Session not found"), true;
    const f = who.u.factors.find((x) => x.id === factor[1]);
    if (!f) return fail(reply, 404, "mfa_factor_not_found", "Factor not found"), true;
    if (m === "POST" && factor[2] === "challenge") {
      const id = randomUUID();
      challenges.set(id, f.id);
      return reply(200, { id, type: "totp", expires_at: Math.floor(Date.now() / 1000) + 300 }), true;
    }
    if (m === "POST" && factor[2] === "verify") {
      if (challenges.get(String(body.challenge_id)) !== f.id) return fail(reply, 422, "mfa_challenge_expired", "Challenge not found"), true;
      if (!totpMatches(f.secret, String(body.code ?? ""))) return fail(reply, 422, "mfa_verification_failed", "Invalid TOTP code entered"), true;
      challenges.delete(String(body.challenge_id));
      f.status = "verified";
      who.s.aal = "aal2";
      who.s.amr = [{ method: "totp", timestamp: Math.floor(Date.now() / 1000) }, ...who.s.amr.filter((a) => a.method !== "totp")];
      return reply(200, issue(who.s)), true;
    }
    if (m === "DELETE" && !factor[2]) {
      if (f.status === "verified" && who.s.aal !== "aal2") return fail(reply, 403, "insufficient_aal", "AAL2 required"), true;
      who.u.factors = who.u.factors.filter((x) => x.id !== f.id);
      return reply(200, { id: f.id }), true;
    }
  }

  if (p === "/verify" && m === "POST") {
    const i = links.findIndex((l) => l.token_hash === body.token_hash && l.type === body.type);
    const u = i >= 0 ? byEmail(links[i].email) : undefined;
    if (!u || banned(u)) return fail(reply, 403, "otp_expired", "Email link is invalid or has expired"), true;
    links.splice(i, 1);
    const s: Session = { id: randomUUID(), userId: u.id, aal: "aal1", amr: [{ method: "otp", timestamp: Math.floor(Date.now() / 1000) }] };
    sessions.set(s.id, s);
    return reply(200, issue(s)), true;
  }
  if (p === "/recover" && m === "POST") {
    const u = byEmail(String(body.email ?? ""));
    if (u) links.push({ email: u.email, type: "recovery", token_hash: randomBytes(20).toString("hex"), redirect_to: url.searchParams.get("redirect_to") });
    return reply(200, {}), true;
  }

  // The admin API: the secret key only.
  if (p === "/invite" || p.startsWith("/admin/")) {
    if (!isService(req)) return fail(reply, 403, "not_admin", "User not allowed"), true;
    if (p === "/invite" && m === "POST") {
      const email = String(body.email ?? "").toLowerCase();
      if (byEmail(email)) return fail(reply, 422, "email_exists", "A user with this email address has already been registered"), true;
      const u = addUser(email, null, (body.data as Record<string, unknown>) ?? {});
      await db.createUser(u.id, u.email);
      links.push({ email, type: "invite", token_hash: randomBytes(20).toString("hex"), redirect_to: url.searchParams.get("redirect_to") });
      return reply(200, publicUser(u)), true;
    }
    if (p === "/admin/users" && m === "GET") {
      return reply(200, { users: [...users.values()].map(publicUser), aud: "authenticated" }), true;
    }
    const one = p.match(/^\/admin\/users\/([0-9a-f-]+)$/);
    const u = one ? users.get(one[1]) : undefined;
    if (one && !u) return fail(reply, 404, "user_not_found", "User not found"), true;
    if (u && m === "PUT") {
      if (body.ban_duration === "none") u.banned_until = null;
      else if (typeof body.ban_duration === "string") {
        u.banned_until = new Date(Date.now() + parseInt(body.ban_duration, 10) * 3600_000).toISOString();
        endSessions(u.id);
      }
      return reply(200, publicUser(u)), true;
    }
    if (u && m === "DELETE") {
      endSessions(u.id);
      users.delete(u.id);
      await db.deleteUser(u.id);
      return reply(200, {}), true;
    }
  }
  return fail(reply, 404, "not_found", "not part of the stand-in"), true;
}
