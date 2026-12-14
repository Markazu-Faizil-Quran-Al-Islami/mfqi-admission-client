"use client";

// Cloudflare Turnstile for the admission form (docs/06-SECURITY.md → "Bots and spam"). Loaded
// late (CLAUDE.md §0): Cloudflare's script is added only when the widget's place comes near the
// screen. The widget writes its token into the form as cf-turnstile-response, which the Server
// Action verifies with the action "apply" (src/lib/forms/turnstile.ts).
import { useEffect, useImperativeHandle, useRef, type Ref } from "react";

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      loading = null;
      reject(new Error("turnstile"));
    };
    document.head.append(s);
  });
  return loading;
}

export type TurnstileHandle = { reset: () => void };

export function TurnstileBox({
  siteKey,
  onToken,
  action = "apply",
  onFirstTouch = false,
  ref,
}: {
  siteKey: string;
  onToken: (token: string | null) => void;
  /** Cloudflare's action label: "apply" for the form, "admin" for the staff sign-in. */
  action?: string;
  /**
   * Load Cloudflare's script only when the person first touches the surrounding form (focus,
   * tap or key), not when the box nears the screen: for a form in the first screen (/status),
   * where "near the screen" would mean at once.
   */
  onFirstTouch?: boolean;
  ref?: Ref<TurnstileHandle>;
}) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);

  useImperativeHandle(ref, () => ({
    reset: () => {
      if (widget.current && window.turnstile) window.turnstile.reset(widget.current);
      onToken(null);
    },
  }));

  useEffect(() => {
    const el = box.current;
    if (!el || !siteKey) return;
    let cancelled = false;
    const start = () =>
      loadScript()
        .then(() => {
          if (cancelled || widget.current || !window.turnstile) return;
          widget.current = window.turnstile.render(el, {
            sitekey: siteKey,
            action,
            language: "bn",
            size: "flexible",
            callback: (token: string) => onToken(token),
            "expired-callback": () => onToken(null),
            "error-callback": () => onToken(null),
          });
        })
        .catch(() => onToken(null));
    if (onFirstTouch) {
      const form = el.closest("form") ?? el;
      const events = ["focusin", "pointerdown", "keydown"] as const;
      const go = () => {
        events.forEach((t) => form.removeEventListener(t, go));
        void start();
      };
      events.forEach((t) => form.addEventListener(t, go, { passive: true }));
      return () => {
        cancelled = true;
        events.forEach((t) => form.removeEventListener(t, go));
      };
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          void start();
        }
      },
      { rootMargin: "800px 0px" },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, [siteKey, onToken, action, onFirstTouch]);

  return <div ref={box} className="min-h-18.5" />;
}
