import { expect, test, type Page } from "@playwright/test";

import { ALL_PATHS } from "../../src/lib/site-pages";

// The site's scroll entrance (owner, 2026-12-13; src/components/home/reveal.tsx), on all 24 pages
// (docs/plans/site-pages.md). No element
// may be left hidden: not with reduced motion, not without JavaScript, and not after scrolling the
// whole page with motion on. Other browser tests should switch the entrance off the same way
// (reducedMotion: "reduce") or wait for it, so they never catch an element mid-animation.
const ROUTES = ALL_PATHS.map((p) => p.path);

/** Scroll the page from top to bottom in screen-sized steps, so every element enters once. The
 * height is read at every step: the content-visibility sections grow as they render. */
async function scrollThrough(page: Page) {
  const step = await page.evaluate(() => Math.round(innerHeight * 0.8));
  for (let y = 0; y <= (await page.evaluate(() => document.documentElement.scrollHeight)); y += step) {
    await page.evaluate((top) => scrollTo(0, top), y);
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(1200); // the longest entrance: 400ms delay + 600ms
}

/** The reveal elements that are laid out (a closed tab or filter panel is not) and not fully shown. */
const hidden = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("[data-reveal]")]
      .filter((el) => el.getClientRects().length > 0)
      .filter((el) => getComputedStyle(el).opacity !== "1")
      .map((el) => el.outerHTML.slice(0, 80)),
  );

/** Reveal elements laid out but never revealed (no "revealed" class) and not shown. */
const notRevealed = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("[data-reveal]")]
      .filter((el) => el.getClientRects().length > 0 && !el.classList.contains("revealed"))
      .filter((el) => getComputedStyle(el).opacity !== "1")
      .map((el) => el.outerHTML.slice(0, 80)),
  );

/** Scroll each revealed element that is still mid-fade back into view. */
async function finishOnScreen(page: Page) {
  const waiting = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("[data-reveal]")]
      .map((el, i) => (el.getClientRects().length > 0 && getComputedStyle(el).opacity !== "1" ? i : -1))
      .filter((i) => i >= 0),
  );
  for (const i of waiting) await page.locator("[data-reveal]").nth(i).scrollIntoViewIfNeeded();
  if (waiting.length) await page.waitForTimeout(1000);
}

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  for (const route of ROUTES) {
    test(`${route}: no element is left at opacity 0`, async ({ page }) => {
      await page.goto(route);
      await scrollThrough(page);
      await expect.poll(() => hidden(page), { timeout: 4000 }).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.classList.contains("reveal-ready"))).toBe(false);
    });
  }
});

test.describe("JavaScript off", () => {
  test.use({ javaScriptEnabled: false });
  for (const route of ROUTES) {
    test(`${route}: no element is left at opacity 0`, async ({ page }) => {
      await page.goto(route);
      await scrollThrough(page);
      await expect.poll(() => hidden(page), { timeout: 4000 }).toEqual([]);
    });
  }
});

test.describe("motion on", () => {
  test.use({ reducedMotion: "no-preference" });
  for (const route of ROUTES) {
    test(`${route}: after scrolling the whole page every element is shown`, async ({ page }) => {
      await page.goto(route);
      // The first screen never starts hidden.
      await expect.poll(() => hidden(page), { timeout: 4000 }).toEqual([]);
      await scrollThrough(page);
      // Every element was revealed during the one pass: none is still waiting for its turn.
      expect(await notRevealed(page)).toEqual([]);
      // And each ends fully shown. Chrome pauses a fade inside a `content-visibility: auto` section
      // that is off screen (the page has scrolled past it), so an element still mid-fade is
      // brought back into view, where the fade finishes; it is not revealed again there.
      await finishOnScreen(page);
      await expect.poll(() => hidden(page), { timeout: 4000 }).toEqual([]);
      if (!route.endsWith("achievements")) return;
      // A panel shown later (the achievements "by country" mode) ends shown too.
      await page.locator("#achievements").scrollIntoViewIfNeeded();
      await page.locator('label:has(input[name="intl-mode"])').nth(1).click();
      await expect(page.locator('input[name="intl-mode"]').nth(1)).toBeChecked();
      await page.waitForTimeout(1200);
      await expect.poll(() => hidden(page), { timeout: 4000 }).toEqual([]);
    });
  }
});
