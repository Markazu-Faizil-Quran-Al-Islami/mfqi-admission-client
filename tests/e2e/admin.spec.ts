import { randomBytes } from "node:crypto";

import { expect, test, type Browser, type Page } from "@playwright/test";

import admin from "../../content/admin.json";
import applyPage from "../../content/pages/apply.json";
import form from "../../content/form.json";
import messages from "../../content/messages.json";
import { totp } from "./totp";

// The staff admin of Phase 5 end to end, against the Supabase stand-in (Auth with TOTP, PostgREST
// with the real grants and RLS) and an app built against it:
//   node node_modules/tsx/dist/cli.mjs tests/e2e/supabase-stand-in.ts
//   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54399 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=stand-in-publishable
//   SUPABASE_SECRET_KEY=stand-in NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA
//   NEXT_PUBLIC_TURNSTILE_ADMIN_SITE_KEY=1x00000000000000000000AA
//   TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA npx next build && npx next start -p 3100
//   E2E_STAND_IN=http://127.0.0.1:54399 E2E_BASE_URL=http://localhost:3100 npx playwright test admin.spec
// What it cannot prove: the real Supabase Auth (its captcha check, rate limits, email templates,
// session refresh timing), which docs/review/REPORT.md lists.

const STAND_IN = process.env.E2E_STAND_IN ?? "";
test.skip(!STAND_IN, "needs the Supabase stand-in (E2E_STAND_IN)");
test.describe.configure({ mode: "serial" });

// The seeded super admin's password is made up by the stand-in at each start; the members'
// passwords by this run. Neither is kept in the repository.
const SUPER = { email: "super@stand-in.test", secret: "" };
const stamp = Date.now().toString().slice(-6);
const memberSecret = () => `Mt1!${randomBytes(12).toString("base64url")}`;
const PASSWORD = memberSecret();
const NEW_PASSWORD = memberSecret();

test.beforeAll(async () => {
  if (!STAND_IN) return;
  SUPER.secret = ((await (await fetch(`${STAND_IN}/__test/super`)).json()) as { secret: string }).secret;
});
const secrets = new Map<string, string>();
const menu = (page: Page) => page.locator(`aside nav[aria-label="${admin.nav.label}"]`);
const topLinks = (page: Page) => menu(page).locator(":scope > div > a");

async function signIn(page: Page, email: string, password: string) {
  await page.goto("/admin/login");
  await page.getByLabel(admin.login.email).fill(email);
  await page.locator("input[name=password]").fill(password);
  await expect(page.locator("input[name=cf-turnstile-response]")).not.toHaveValue("", { timeout: 30_000 });
  await page.getByRole("button", { name: admin.login.submit }).click();
}

/** On /admin/mfa/setup: reads the key, keeps it, and confirms with the current code. */
async function enroll(page: Page, email: string) {
  await expect(page).toHaveURL(/\/admin\/mfa\/setup$/);
  const secret = (await page.locator("p.select-all").innerText()).trim();
  secrets.set(email, secret);
  await page.getByLabel(admin.mfa.code).fill(totp(secret));
  await page.getByRole("button", { name: admin.mfa_setup.submit }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

async function code(page: Page, email: string) {
  await expect(page).toHaveURL(/\/admin\/mfa$/);
  await page.getByLabel(admin.mfa.code).fill(totp(secrets.get(email)!));
  await page.getByRole("button", { name: admin.mfa.submit }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

async function wide(browser: Browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  return { context, page: await context.newPage() };
}

test("the admin asks for a session first, and is never cached or indexed", async ({ page, request }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(admin.login.title);
  for (const path of ["/admin/login", "/admin/users"]) {
    const r = await request.get(path, { maxRedirects: 0 });
    expect(r.headers()["cache-control"]).toContain("no-store");
    expect(r.headers()["x-robots-tag"]).toContain("noindex");
  }
  // The public pages never pass through proxy.ts.
  const apply = await request.get("/apply");
  expect(apply.headers()["set-cookie"] ?? "").not.toContain("mfqi_admin_seen");
});

test("a wrong password is refused with the plain message", async ({ page }) => {
  await signIn(page, SUPER.email, "Not-The-Password-1!");
  await expect(page.locator("main").getByRole("alert")).toHaveText(admin.login.invalid);
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test("the super admin's first sign-in sets up the authenticator, then the whole menu", async ({ browser }) => {
  const { context, page } = await wide(browser);
  await signIn(page, SUPER.email, SUPER.secret);
  await enroll(page, SUPER.email);
  await expect(topLinks(page)).toHaveText([
    admin.nav.dashboard,
    new RegExp(`^${admin.nav.applications}`),
    admin.nav.exams,
    admin.nav.emails,
    admin.nav.audit,
    admin.nav.users,
    admin.nav.settings,
  ]);
  // Under "আবেদনসমূহ": one link per active department, opening the list filtered to it.
  const config = (await (await fetch(`${STAND_IN}/rest/v1/rpc/public_config`, { method: "POST", headers: { authorization: "Bearer stand-in" } })).json()) as {
    departments: { id: string; name: string }[];
  };
  const children = menu(page).locator("ul a");
  await expect(children).toHaveCount(config.departments.length);
  for (const [i, d] of config.departments.entries()) {
    await expect(children.nth(i)).toHaveAttribute("href", `/admin/applications?department=${d.id}`);
    await expect(children.nth(i)).toContainText(d.name);
  }
  // The dashboard's first row: the total and one card per department.
  await expect(page.getByRole("link", { name: admin.dashboard.view_list })).toHaveCount(config.departments.length + 1);
  await expect(page.locator("header")).toContainText(`${admin.top_bar.registration}: ${admin.top_bar.registration_open}`);
  await page.screenshot({ path: "test-results/admin-dashboard-1440.png", fullPage: true });

  // A second sign-in asks for the code, not the set-up.
  await page.locator("header").getByRole("button", { name: admin.top_bar.user_menu }).click();
  await page.getByRole("menuitem", { name: admin.top_bar.logout }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await signIn(page, SUPER.email, SUPER.secret);
  await code(page, SUPER.email);
  await context.storageState({ path: "test-results/super.json" });
  await context.close();
});

for (const role of ["admin", "examiner"] as const) {
  test(`an invited ${role} sets a password and an authenticator, and sees only their menu`, async ({ browser }) => {
    const email = `${role}-${stamp}@stand-in.test`;
    const boss = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: "test-results/super.json" });
    const page = await boss.newPage();
    await page.goto("/admin/users");
    await page.getByRole("button", { name: admin.users.add }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel(admin.users.name).fill(`পরীক্ষা ${role}`);
    await dialog.getByLabel(admin.users.email).fill(email);
    await dialog.getByLabel(admin.users.role).selectOption(role);
    await dialog.getByRole("button", { name: admin.users.invite_submit }).click();
    await expect(page.getByText(admin.users.invited)).toBeVisible();
    await expect(page.getByRole("cell", { name: email })).toBeVisible();
    await boss.close();

    const link = (await (await fetch(`${STAND_IN}/__test/auth-links?email=${encodeURIComponent(email)}`)).json()) as { token_hash: string; redirect_to: string };
    expect(link.redirect_to).toMatch(/\/admin\/auth\/confirm$/);
    const { context, page: member } = await wide(browser);
    await member.goto(`/admin/auth/confirm?token_hash=${link.token_hash}&type=invite`);
    await expect(member).toHaveURL(/\/admin\/set-password$/);
    await member.locator("input[name=password]").fill("short");
    await member.locator("input[name=confirm]").fill("short");
    await member.getByRole("button", { name: admin.set_password.submit }).click();
    await expect(member.getByText(admin.set_password.weak)).toBeVisible();
    await member.locator("input[name=password]").fill(PASSWORD);
    await member.locator("input[name=confirm]").fill(PASSWORD);
    await member.getByRole("button", { name: admin.set_password.submit }).click();
    await enroll(member, email);

    const expected =
      role === "admin"
        ? [admin.nav.dashboard, new RegExp(`^${admin.nav.applications}`), admin.nav.exams, admin.nav.emails, admin.nav.settings]
        : [admin.nav.dashboard, new RegExp(`^${admin.nav.applications}`), admin.nav.exams];
    await expect(topLinks(member)).toHaveText(expected);
    await member.locator("header").getByRole("button", { name: admin.top_bar.user_menu }).click();
    await expect(member.getByRole("menu")).toContainText(messages.role_labels[role]);
    await member.keyboard.press("Escape");

    for (const path of role === "admin" ? ["/admin/users"] : ["/admin/users", "/admin/settings"]) {
      await member.goto(path);
      await expect(member.getByRole("heading", { name: admin.common.no_permission_title })).toBeVisible();
    }
    // An invitation link works once.
    await member.goto(`/admin/auth/confirm?token_hash=${link.token_hash}&type=invite`);
    await expect(member).toHaveURL(/\/admin\/login\?reason=link$/);
    await context.close();
  });
}

test("the registration switch closes and reopens /apply at once", async ({ browser }) => {
  const boss = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: "test-results/super.json" });
  const page = await boss.newPage();
  await page.goto("/admin/settings");
  const toggle = page.getByRole("switch", { name: admin.settings.registration_switch });
  await expect(toggle).toBeChecked();
  await toggle.click();
  await page.getByRole("dialog").getByRole("button", { name: admin.settings.confirm_close }).click();
  await expect(page.getByText(admin.settings.closed, { exact: true })).toBeVisible();
  await expect(toggle).not.toBeChecked();
  await expect(page.locator("header")).toContainText(`${admin.top_bar.registration}: ${admin.top_bar.registration_closed}`);

  const visitor = await browser.newPage();
  await visitor.goto("/apply");
  await expect(visitor.locator("section[aria-labelledby=closed-title]")).toContainText(form.closed.title);
  await expect(visitor.getByText(applyPage.registration.open)).toHaveCount(0);

  await toggle.click();
  await page.getByRole("dialog").getByRole("button", { name: admin.settings.confirm_open }).click();
  await expect(toggle).toBeChecked();
  await visitor.goto("/apply");
  await expect(visitor.getByText(applyPage.registration.open)).toBeVisible();
  await expect(visitor.locator("form")).toHaveCount(1);
  await visitor.close();
  await boss.close();
});

test("settings: the session label, a class added and removed, a bad phone refused", async ({ browser }) => {
  const boss = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: "test-results/super.json" });
  const page = await boss.newPage();
  await page.goto("/admin/settings");
  const phones = page.getByLabel(admin.settings.phones);
  const before = await phones.inputValue();
  await phones.fill("12345");
  await page.locator("section[aria-labelledby=registration-title]").getByRole("button", { name: admin.common.save }).click();
  await expect(page.getByText(admin.settings.phone_invalid)).toBeVisible();
  await phones.fill(before);

  const session = page.getByLabel(admin.settings.session_label);
  const label = await session.inputValue();
  await session.fill(`২০২৭-${stamp}`);
  await page.locator("section[aria-labelledby=session-title]").getByRole("button", { name: admin.common.save }).click();
  await expect(page.getByText(admin.common.saved)).toBeVisible();
  const visitor = await browser.newPage();
  await visitor.goto("/apply");
  await expect(visitor.locator("main")).toContainText(`২০২৭-${stamp}`);
  await visitor.close();
  // Back to the stand-in's label, which the admission form's test expects.
  await session.fill(label);
  await page.locator("section[aria-labelledby=session-title]").getByRole("button", { name: admin.common.save }).click();
  await expect(session).toHaveValue(label);
  const again = await browser.newPage();
  await expect(async () => {
    await again.goto("/apply");
    await expect(again.getByRole("heading", { level: 1 })).toHaveText(new RegExp(` ${label}$`), { timeout: 1000 });
  }).toPass({ timeout: 15_000 });
  await again.close();

  const name = `পরীক্ষার জামাত ${stamp}`;
  const first = page.locator("section[aria-labelledby=departments-title] > ul > li").first();
  await first.getByRole("button", { name: new RegExp(`^${admin.settings.add_class}`) }).click();
  const add = page.getByRole("dialog");
  await add.getByLabel(admin.settings.new_class).fill(name);
  await add.getByRole("button", { name: admin.settings.add_class }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(first.getByText(name)).toBeVisible();
  await first.getByRole("button", { name: `${admin.settings.delete}: ${name}` }).click();
  await page.getByRole("dialog").getByRole("button", { name: admin.settings.delete }).click();
  await expect(first.getByText(name)).toHaveCount(0);
  await page.screenshot({ path: "test-results/admin-settings-1440.png", fullPage: true });
  await boss.close();
});

test("a disabled member is out at once", async ({ browser }) => {
  const email = `examiner-${stamp}@stand-in.test`;
  const { context, page: member } = await wide(browser);
  await signIn(member, email, PASSWORD);
  await code(member, email);

  const boss = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: "test-results/super.json" });
  const page = await boss.newPage();
  await page.goto("/admin/users");
  const row = page.getByRole("row").filter({ hasText: email });
  await row.getByRole("button", { name: admin.users.disable }).click();
  await expect(row).toContainText(admin.users.inactive);

  await member.reload();
  await expect(member).toHaveURL(/\/admin\/login/);
  await signIn(member, email, PASSWORD);
  await expect(member.locator("main").getByRole("alert")).toHaveText(admin.login.invalid);

  await row.getByRole("button", { name: admin.users.enable }).click();
  await expect(row).toContainText(admin.users.active);
  await boss.close();
  await context.close();
});

test("an idle session ends after an hour", async ({ browser }) => {
  const boss = await browser.newContext({ storageState: "test-results/super.json" });
  const page = await boss.newPage();
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin$/);
  const url = new URL(page.url());
  await boss.addCookies([{ name: "mfqi_admin_seen", value: String(Date.now() - 61 * 60 * 1000), domain: url.hostname, path: "/admin" }]);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login\?reason=expired$/);
  await expect(page.locator("main").getByText(admin.login.expired)).toBeVisible();
  await boss.close();
});

test("my account at 375: the menu sheet, my name", async ({ browser }) => {
  const email = `admin-${stamp}@stand-in.test`;
  const context = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const page = await context.newPage();
  await signIn(page, email, PASSWORD);
  await code(page, email);
  await page.getByRole("button", { name: admin.nav.open }).click();
  const sheet = page.getByRole("dialog");
  await expect(sheet.locator(`nav[aria-label="${admin.nav.label}"] > div > a`)).toHaveCount(5);
  await sheet.getByRole("link", { name: admin.nav.settings }).click();
  await expect(page).toHaveURL(/\/admin\/settings$/);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.screenshot({ path: "test-results/admin-settings-375.png", fullPage: true });

  await page.goto("/admin/account");
  await page.getByLabel(admin.account.name).fill(`নতুন নাম ${stamp}`);
  await page.locator("section[aria-labelledby=profile-title]").getByRole("button", { name: admin.common.save }).click();
  await expect(page.getByText(admin.common.saved)).toBeVisible();
  // On phones the toast sits at the top, over the top bar (DESIGN.md §7): close it first.
  await page.getByRole("region", { name: /Notifications/ }).getByRole("button", { name: admin.common.close }).click();
  await page.locator("header").getByRole("button", { name: admin.top_bar.user_menu }).click();
  await expect(page.getByRole("menu")).toContainText(`নতুন নাম ${stamp}`);
  await page.keyboard.press("Escape");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await page.screenshot({ path: "test-results/admin-account-375.png", fullPage: true });
  await context.close();
});

test("a reset link sets a new password, then the authenticator's code", async ({ browser }) => {
  const email = `examiner-${stamp}@stand-in.test`;
  const { context, page } = await wide(browser);
  await page.goto("/admin/forgot");
  await page.getByLabel(admin.login.email).fill(email);
  await expect(page.locator("input[name=cf-turnstile-response]")).not.toHaveValue("", { timeout: 30_000 });
  await page.getByRole("button", { name: admin.forgot.submit }).click();
  // The same answer whether or not the address has an account.
  await expect(page.locator("main").getByRole("status")).toHaveText(admin.forgot.sent);

  const link = (await (await fetch(`${STAND_IN}/__test/auth-links?email=${encodeURIComponent(email)}`)).json()) as { type: string; token_hash: string };
  expect(link.type).toBe("recovery");
  await page.goto(`/admin/auth/confirm?token_hash=${link.token_hash}&type=recovery`);
  await expect(page).toHaveURL(/\/admin\/set-password$/);
  await page.locator("input[name=password]").fill(PASSWORD);
  await page.locator("input[name=confirm]").fill(PASSWORD);
  await page.getByRole("button", { name: admin.set_password.submit }).click();
  await expect(page.getByText(admin.set_password.same)).toBeVisible();
  await page.locator("input[name=password]").fill(NEW_PASSWORD);
  await page.locator("input[name=confirm]").fill(NEW_PASSWORD);
  await page.getByRole("button", { name: admin.set_password.submit }).click();
  await code(page, email);
  await context.close();
});
