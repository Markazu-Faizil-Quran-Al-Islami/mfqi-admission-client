// The public actions' own per-IP limits, the second layer behind the Vercel Firewall rule
// (docs/06-SECURITY.md → "The per-IP limit"): 6 applications and 15 status checks per 10 minutes. The IP address is
// held only in this server instance's memory, for at most 10 minutes; it is never stored with an
// application, never sent anywhere and never written to a log.
import "server-only";

const WINDOW_MS = 10 * 60 * 1000;

function limiter(max: number) {
  const seen = new Map<string, number[]>();
  return (ip: string | null, now = Date.now()) => allow(seen, max, ip, now);
}

/** true when this IP may submit now (and counts this attempt); false when over the limit. */
export const allowSubmit = limiter(6);
/** The same for /status (15 per 10 minutes). */
export const allowStatusCheck = limiter(15);

function allow(seen: Map<string, number[]>, MAX_PER_WINDOW: number, ip: string | null, now: number): boolean {
  if (!ip) return true;
  // Forget old entries so the map never grows without bound.
  if (seen.size > 5000) for (const [key, times] of seen) if (times.every((t) => now - t > WINDOW_MS)) seen.delete(key);
  const recent = (seen.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    seen.set(ip, recent);
    return false;
  }
  recent.push(now);
  seen.set(ip, recent);
  return true;
}
