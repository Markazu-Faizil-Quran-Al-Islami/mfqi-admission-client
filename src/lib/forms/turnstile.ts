// Cloudflare Turnstile, verified on the server (docs/06-SECURITY.md → "Bots and spam"): the
// token, the widget's action and the hostname. The visitor's IP address is not sent.
import "server-only";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
/** The widget's action, set by the form (TurnstileBox) and checked here; /status uses "status". */
export const TURNSTILE_ACTION = "apply";

/** Cloudflare's documented testing secrets: they answer without a real hostname or action. */
const isTestingSecret = (secret: string) => /^[123]x0{30,}AA$/.test(secret);

export async function verifyTurnstile(token: string | null, action: string = TURNSTILE_ACTION): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret || !token) return false;
  try {
    const res = await fetch(VERIFY_URL, {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      cache: "no-store",
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean; action?: string; hostname?: string };
    if (!data.success) return false;
    if (isTestingSecret(secret)) return true;
    const site = process.env.NEXT_PUBLIC_SITE_URL;
    const hostOk = !site || data.hostname === new URL(site).hostname;
    return data.action === action && hostOk;
  } catch {
    return false;
  }
}
