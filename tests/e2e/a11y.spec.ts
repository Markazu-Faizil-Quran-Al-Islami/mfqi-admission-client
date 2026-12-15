import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Browser, type Page } from "@playwright/test";

import admin from "../../content/admin.json";
import { totp } from "./totp";

// Phase 8 (docs/07-BUILD-PLAN.md): axe and a keyboard pass on every screen the public site pages'
// QA does not cover: the admission pages, the 404, and every admin screen as a super admin.
// The 24 site pages are covered the same way in docs/review/REPORT.md, item 6.
// Against the stand-in (build and start the app as tests/e2e/admin.spec.ts says):
//   E2E_STAND_IN=http://127.0.0.1:54399 E2E_BASE_URL=http://localhost:3100 npx playwright test a11y
const STAND_IN = process.env.E2E_STAND_IN ?? "";
test.skip(!STAND_IN, "needs the Supabase stand-in (E2E_STAND_IN)");

const PUBLIC = ["/apply", "/apply/success?token=x", "/status", "/pledges", "/terms", "/privacy", "/no-such-page", "/admin/login", "/admin/forgot"];
const ADMIN = ["/admin", "/admin/applications", "PROFILE", "/admin/exams", "/admin/settings", "/admin/users", "/admin/emails", "/admin/audit", "/admin/account"];
const VIEWS = [
  { width: 1440, height: 900, colorScheme: "light" as const },
  { width: 375, height: 812, colorScheme: "dark" as const },
];

// A super admin of its own for this worker, made at its first sign-in (a worker restarted after a
// failure makes a new one, so each run stands alone).
const member = { email: "", secret: "", state: "" };

async function axe(page: Page, where: string) {
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).exclude("iframe").analyze();
  expect.soft(result.violations.map((v) => `${where}: ${v.id} (${v.impact}) ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

/** Every Content Security Policy violation the browser reports on this page. */
function cspWatch(page: Page) {
  const seen: string[] = [];
  page.on("console", (m) => /Content.Security.Policy/i.test(m.text()) && seen.push(`${page.url()}: ${m.text().slice(0, 200)}`));
  return seen;
}

/** Tab through the screen: focus moves on, lands only on visible elements, and always shows. */
async function keyboard(page: Page, where: string) {
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  const seen = new Set<string>();
  const problems: string[] = [];
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    const f = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      const hidden = r.width === 0 || r.height === 0 || !!el.closest("[aria-hidden=true],[inert]");
      // The ring is on the element, or on the label around it (the form's radio and checkbox cards).
      const shows = (st: CSSStyleDeclaration) => (st.outlineStyle !== "none" && parseFloat(st.outlineWidth) > 0) || (st.boxShadow !== "none" && !/^(rgba\(0, 0, 0, 0\) 0px 0px 0px 0px,? ?)+$/.test(st.boxShadow));
      const label = el.closest("label");
      const ring = shows(s) || (label !== null && shows(getComputedStyle(label)));
      const path = `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}:${(el.getAttribute("aria-label") ?? el.textContent ?? "").trim().slice(0, 30)}:${Math.round(r.top + scrollY)}:${Math.round(r.left)}`;
      // Cloudflare Turnstile: an empty host beside its hidden response field, its frame in a closed
      // shadow root that draws its own focus ring. Its inside is Cloudflare's.
      const turnstile = el.tagName === "IFRAME" || !!el.parentElement?.querySelector(":scope > input[name=cf-turnstile-response]");
      return { path, hidden, ring, turnstile };
    });
    if (!f) continue;
    if (f.turnstile) continue;
    if (f.hidden) problems.push(`${where}: focus on a hidden element ${f.path}`);
    if (!f.ring) problems.push(`${where}: no visible focus on ${f.path}`);
    if (seen.has(f.path)) break; // came round again
    seen.add(f.path);
  }
  expect.soft(problems).toEqual([]);
  // At least one stop (the 404 page has one link: focus comes back to it).
  expect.soft(seen.size, `${where}: the keyboard reaches the screen`).toBeGreaterThan(0);
}

async function signIn(browser: Browser, view: (typeof VIEWS)[number]) {
  const context = await browser.newContext({
    viewport: { width: view.width, height: view.height },
    colorScheme: view.colorScheme,
    reducedMotion: "reduce",
    storageState: member.state ? JSON.parse(member.state) : undefined,
  });
  const page = await context.newPage();
  if (!member.state) {
    member.email = `a11y-${Date.now().toString().slice(-7)}@stand-in.test`;
    const r = await fetch(`${STAND_IN}/__test/staff`, { method: "POST", body: JSON.stringify({ email: member.email, role: "super_admin", name: "a11y" }) });
    member.secret = ((await r.json()) as { secret: string }).secret;
    await page.goto("/admin/login");
    await page.getByLabel(admin.login.email).fill(member.email);
    await page.locator("input[name=password]").fill(member.secret);
    await expect(page.locator("input[name=cf-turnstile-response]")).not.toHaveValue("", { timeout: 30_000 });
    await page.getByRole("button", { name: admin.login.submit }).click();
    await expect(page).toHaveURL(/\/admin\/mfa\/setup$/);
    // The authenticator setup screen, checked while it is on screen.
    await axe(page, "/admin/mfa/setup");
    const secret = (await page.locator("p.select-all").innerText()).trim();
    await page.getByLabel(admin.mfa.code).fill(totp(secret));
    await page.getByRole("button", { name: admin.mfa_setup.submit }).click();
    await expect(page).toHaveURL(/\/admin$/);
    member.state = JSON.stringify(await context.storageState());
  }
  return { context, page };
}

for (const view of VIEWS) {
  test(`public and sign-in screens at ${view.width}, ${view.colorScheme}: axe and the keyboard`, async ({ browser }) => {
    test.setTimeout(600_000);
    const context = await browser.newContext({ viewport: { width: view.width, height: view.height }, colorScheme: view.colorScheme, reducedMotion: "reduce" });
    const page = await context.newPage();
    const csp = cspWatch(page);
    for (const path of PUBLIC) {
      await page.goto(path);
      await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
      await axe(page, path);
      await keyboard(page, path);
    }
    expect(csp).toEqual([]);
    await context.close();
  });

  test(`every admin screen at ${view.width}, ${view.colorScheme}: axe and the keyboard`, async ({ browser }) => {
    test.setTimeout(600_000);
    const { context, page } = await signIn(browser, view);
    const csp = cspWatch(page);
    await page.goto("/admin/applications");
    const profile = await page.locator('main a[href^="/admin/applications/"]').first().getAttribute("href");
    for (const path of ADMIN) {
      const to = path === "PROFILE" ? (profile ?? "/admin/applications") : path;
      await page.goto(to);
      await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
      await axe(page, to);
      await keyboard(page, to);
    }
    expect(csp).toEqual([]);
    await context.close();
  });
}
