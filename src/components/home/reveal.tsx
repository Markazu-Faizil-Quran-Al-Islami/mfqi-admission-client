"use client";

import { useEffect } from "react";

/**
 * The home page's scroll entrance (owner, 2026-12-13; DESIGN.md §9), as on the old site: each
 * element marked data-reveal fades in and rises about 24px when a tenth of it enters the screen,
 * once. Safe by default: nothing is hidden until this has run (it adds .reveal-ready to <html>),
 * so without JavaScript, or if it fails, everything shows; with reduced motion it does nothing.
 * Whatever is on screen at load is marked shown first, so it never starts hidden. Cards of one
 * group (data-reveal-group) that arrive together come one after another, 70ms apart, the last no
 * later than 400ms after the first. When an element enters, any earlier one that was scrolled past
 * unseen (a fast scroll) is shown at once, so nothing stays hidden above the screen. CSS does the
 * motion (globals.css, [data-reveal]).
 */
export function Reveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const show = (el: Element) => el.classList.add("revealed");
    const items = [...document.querySelectorAll("[data-reveal]")];
    const pending = new Set(items);
    const observer = new IntersectionObserver(
      (entries) => {
        const batch = new Map<Element, number>();
        let last = -1;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          last = Math.max(last, items.indexOf(el));
          const group = el.closest("[data-reveal-group]");
          if (group) {
            const k = batch.get(group) ?? 0;
            batch.set(group, k + 1);
            el.style.transitionDelay = `${Math.min(k * 70, 400)}ms`;
          }
          show(el);
          observer.unobserve(el);
          pending.delete(el);
        }
        for (const el of pending) {
          if (items.indexOf(el) > last) break;
          if (el.getBoundingClientRect().bottom < 0) {
            show(el);
            observer.unobserve(el);
            pending.delete(el);
          }
        }
      },
      { threshold: 0.1 },
    );
    for (const el of items) {
      const r = el.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) {
        show(el);
        pending.delete(el);
      } else observer.observe(el);
    }
    document.documentElement.classList.add("reveal-ready");
    return () => observer.disconnect();
  }, []);
  return null;
}
