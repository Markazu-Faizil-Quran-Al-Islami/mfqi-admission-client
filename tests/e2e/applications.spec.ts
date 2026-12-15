import { readdirSync, readFileSync } from "node:fs";

import { expect, test, type Browser, type Page } from "@playwright/test";

import admin from "../../content/admin.json";
import { totp } from "./totp";

// Phase 6 end to end: the applications list, bulk exam scheduling in batches with the progress
// bar and the mail pace, one application's profile, the note, cancel, restore, delete, the CSV,
// the email log, and what each role may do. Against the stand-in with the sample applications:
//   STAND_IN_SAMPLES=200 node node_modules/tsx/dist/cli.mjs tests/e2e/supabase-stand-in.ts
//   (build and start the app as tests/e2e/admin.spec.ts says, with MAIL_CAPTURE_DIR=<folder>)
//   E2E_STAND_IN=http://127.0.0.1:54399 E2E_BASE_URL=http://localhost:3100 E2E_MAIL_DIR=<folder>
//   npx playwright test applications.spec
// Its members are made by the stand-in (POST /__test/staff), so it does not depend on the order
// of the other specs. What it cannot prove: real SMTP delivery, Supabase Storage's signed URLs.

const STAND_IN = process.env.E2E_STAND_IN ?? "";
const MAIL_DIR = process.env.E2E_MAIL_DIR ?? "";
test.skip(!STAND_IN, "needs the Supabase stand-in (E2E_STAND_IN)");
test.describe.configure({ mode: "serial" });

const w = admin.applications;
const a = admin.application;
const s = admin.schedule;
const bn = (n: number) => n.toLocaleString("bn-BD", { useGrouping: false });
const stamp = Date.now().toString().slice(-6);

type Member = { email: string; secret: string; totp?: string; state?: string };
const members: Record<"super_admin" | "admin" | "examiner", Member> = {
  super_admin: { email: `apps-super-${stamp}@stand-in.test`, secret: "" },
  admin: { email: `apps-admin-${stamp}@stand-in.test`, secret: "" },
  examiner: { email: `apps-examiner-${stamp}@stand-in.test`, secret: "" },
};

test.beforeAll(async () => {
  if (!STAND_IN) return;
  for (const [role, m] of Object.entries(members)) {
    const r = await fetch(`${STAND_IN}/__test/staff`, { method: "POST", body: JSON.stringify({ email: m.email, role, name: `${role} ${stamp}` }) });
    m.secret = ((await r.json()) as { secret: string }).secret;
  }
});

/** A signed-in page for the role: the first time it sets up the authenticator, then reuses the session. */
async function as(browser: Browser, role: keyof typeof members, width = 1440) {
  const m = members[role];
  const context = await browser.newContext({ viewport: { width, height: width < 760 ? 812 : 900 }, acceptDownloads: true, storageState: m.state ? JSON.parse(m.state) : undefined });
  const page = await context.newPage();
  if (!m.state) {
    await page.goto("/admin/login");
    await page.getByLabel(admin.login.email).fill(m.email);
    await page.locator("input[name=password]").fill(m.secret);
    await expect(page.locator("input[name=cf-turnstile-response]")).not.toHaveValue("", { timeout: 30_000 });
    await page.getByRole("button", { name: admin.login.submit }).click();
    await expect(page).toHaveURL(/\/admin\/mfa\/setup$/);
    m.totp = (await page.locator("p.select-all").innerText()).trim();
    await page.getByLabel(admin.mfa.code).fill(totp(m.totp));
    await page.getByRole("button", { name: admin.mfa_setup.submit }).click();
    await expect(page).toHaveURL(/\/admin$/);
    m.state = JSON.stringify(await context.storageState());
  }
  return { context, page };
}

const rows = (page: Page) => page.locator("main table tbody tr");
const emailLog = async () => (await (await fetch(`${STAND_IN}/__test/email-log`)).json()) as { kind: string; status: string; to_email: string; application_id: string | null }[];
const dhakaDay = (plus: number) => new Date(Date.now() + plus * 86_400_000).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });

async function openFirst(page: Page, query: string) {
  await page.goto(`/admin/applications?${query}`);
  const link = rows(page).first().locator("a[href^='/admin/applications/']").first();
  const text = (await link.innerText()).trim(); // the avatar's initial, then the name
  await link.click();
  const h1 = page.locator("main h1:not(.sr-only)");
  await expect(h1).toBeVisible();
  const name = (await h1.innerText()).trim();
  expect(text.endsWith(name)).toBe(true);
  return { name, url: page.url() };
}

test("the list: tabs with counts, search, a filter, pages", async ({ browser }) => {
  const { context, page } = await as(browser, "super_admin");
  await page.goto("/admin/applications");
  const tabs = page.getByRole("navigation", { name: w.tabs_label });
  for (const label of Object.values(w.tabs)) await expect(tabs.getByRole("link", { name: new RegExp(`^${label}`) })).toBeVisible();
  await expect(tabs.getByRole("link", { name: new RegExp(`^${w.tabs.all}`) })).toHaveAttribute("aria-current", "page");
  await expect(rows(page)).toHaveCount(25);

  // Search by registration number: one row.
  await page.getByLabel(w.search_label, { exact: true }).fill("MFQ-26-0007");
  await page.getByRole("search").getByRole("button", { name: w.apply }).click();
  await expect(page).toHaveURL(/q=MFQ-26-0007/);
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page).first()).toContainText("MFQ-26-0007");

  // A tab: every row carries its status.
  await page.goto("/admin/applications?status=cancelled");
  await expect(rows(page).first()).toBeVisible();
  for (const badge of await rows(page).locator("[data-status]").all()) await expect(badge).toHaveAttribute("data-status", "cancelled");

  // No match.
  await page.goto("/admin/applications?q=%E0%A6%95%E0%A6%96%E0%A6%97%E0%A6%98%E0%A6%99");
  await expect(page.locator("main")).toContainText(w.no_match);

  // The next page and the page size.
  await page.goto("/admin/applications");
  await page.getByRole("link", { name: w.next }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(page.locator("main")).toContainText(w.page_of.replace("{page}", bn(2)).split(" /")[0]);
  await page.getByRole("link", { name: bn(50), exact: true }).click();
  await expect(rows(page)).toHaveCount(50);
  await context.close();
});

test("bulk scheduling: 25 in batches of 10, the mail pace, the progress bar, one email each", async ({ browser }) => {
  // Waits only: a slow computer took ~26 s for the first two batches (2026-12-15, D6-1).
  test.setTimeout(300_000);
  const { context, page } = await as(browser, "super_admin");
  await page.goto("/admin/applications?status=pending");
  const pendingTab = page.getByRole("navigation", { name: w.tabs_label }).getByRole("link", { name: new RegExp(`^${w.tabs.pending}`) });
  const before = await pendingTab.innerText();
  const ids = await rows(page).locator("a[href^='/admin/applications/']").evaluateAll((as) => [...new Set(as.map((x) => x.getAttribute("href")!.split("/").pop()!))]);
  expect(ids).toHaveLength(25);
  const logBefore = (await emailLog()).length;

  await page.locator("main label").filter({ hasText: w.select_page }).click();
  await expect(page.getByText(w.selected.replace("{count}", bn(25)))).toBeVisible();
  await page.locator("main").getByRole("button", { name: w.bulk_schedule }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText(s.recipients.replace("{count}", bn(25)));

  // Refused first: a past date and no venue.
  await dialog.getByLabel(s.date).fill(dhakaDay(-1));
  await dialog.getByLabel(s.venue).fill("");
  await dialog.getByRole("button", { name: s.submit }).click();
  await expect(dialog).toContainText(s.date_invalid);
  await expect(dialog).toContainText(s.venue_required);

  await dialog.getByLabel(s.date).fill(dhakaDay(5));
  await dialog.getByLabel(s.time).fill("10:30");
  await dialog.getByLabel(s.venue).fill("মাদরাসা ভবন, মিরপুর-১");
  await dialog.getByLabel(s.note).fill("সঙ্গে কুরআন শরীফ আনবে।");
  await dialog.getByRole("button", { name: s.submit }).click();
  await expect(dialog.getByRole("progressbar")).toBeVisible();
  await expect(dialog).toContainText(s.keep_open);
  // Twenty a minute: the third batch waits for the minute to pass.
  await expect(dialog).toContainText(s.waiting, { timeout: 90_000 });
  await expect(dialog).toContainText(s.summary_title, { timeout: 120_000 });
  await expect(dialog).toContainText(s.sent.replace("{count}", bn(25)));
  await dialog.getByRole("button", { name: admin.common.close }).first().click();

  await expect(pendingTab).not.toHaveText(before);
  const log = (await emailLog()).slice(0, (await emailLog()).length - logBefore);
  const scheduled = log.filter((r) => r.kind === "exam_schedule" && r.status === "sent");
  expect(new Set(scheduled.map((r) => r.application_id))).toEqual(new Set(ids));
  if (MAIL_DIR) {
    const latest = readdirSync(MAIL_DIR).filter((f) => f.endsWith(".eml")).sort().slice(-25);
    const one = readFileSync(`${MAIL_DIR}/${latest[0]}`, "utf8");
    expect(one).toContain("application/pdf"); // the application form travels with the date
  }

  // On the profile: the date, the venue, the email noted, and the history.
  await page.goto(`/admin/applications/${ids[0]}`);
  await expect(page.locator("main")).toContainText("মাদরাসা ভবন, মিরপুর-১");
  await expect(page.locator("main")).toContainText(a.notified_yes);
  await expect(page.getByRole("button", { name: a.reschedule })).toBeVisible();
  await context.close();
});

test("the profile: back link, card, sections, the note kept with its history", async ({ browser }) => {
  const { context, page } = await as(browser, "super_admin");
  await openFirst(page, "status=pending");
  await expect(page.getByRole("link", { name: a.back })).toHaveAttribute("href", "/admin/applications");
  const main = page.locator("main");
  await expect(main).toContainText(a.reg_no);
  await expect(main.locator("[data-status=pending]").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: a.next_title })).toBeVisible();
  await expect(page.getByRole("button", { name: a.schedule })).toBeVisible();
  await expect(page.getByRole("heading", { name: a.history_title })).toBeVisible();

  const note = "অভিভাবক ফোনে কথা বলেছেন।";
  await page.getByLabel(a.note_title).fill(note);
  await page.getByRole("button", { name: admin.common.save }).click();
  await expect(page.getByText(a.note_saved)).toBeVisible();
  await page.reload();
  await expect(page.getByLabel(a.note_title)).toHaveValue(note);
  await expect(main).toContainText(admin.audit_actions.note_changed);

  // The email again: the registration email, logged.
  const before = (await emailLog()).length;
  await page.getByRole("button", { name: a.email_again }).click();
  await page.getByRole("dialog").getByRole("button", { name: a.email_send }).click();
  await expect(page.getByText(a.email_sent)).toBeVisible();
  const log = await emailLog();
  expect(log.length).toBe(before + 1);
  expect(log[0]).toMatchObject({ kind: "registration", status: "sent" });
  await context.close();
});

test("cancel with a reason, then restore", async ({ browser }) => {
  const { context, page } = await as(browser, "super_admin");
  await openFirst(page, "status=pending");
  await page.getByRole("button", { name: a.cancel }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: a.cancel_submit }).click();
  await expect(dialog).toContainText(a.cancel_reason_required);
  await dialog.getByLabel(a.cancel_reason).fill("অভিভাবকের অনুরোধে");
  await dialog.getByRole("button", { name: a.cancel_submit }).click();
  await expect(page.getByText(a.cancelled_done)).toBeVisible();
  await expect(page.locator("main [data-status=cancelled]").first()).toBeVisible();
  await expect(page.locator("main")).toContainText("অভিভাবকের অনুরোধে");
  expect((await emailLog())[0]).toMatchObject({ kind: "cancelled", status: "sent" });

  await page.getByRole("button", { name: a.restore }).click();
  await page.getByRole("dialog", { name: a.restore_title }).getByRole("button", { name: a.restore }).click();
  await expect(page.getByText(a.restored)).toBeVisible();
  await expect(page.locator("main [data-status=pending]").first()).toBeVisible();
  await context.close();
});

test("delete asks for the registration number, then leaves only the audit row", async ({ browser }) => {
  const { context, page } = await as(browser, "super_admin");
  await openFirst(page, "status=cancelled");
  const reg = (await page.locator("main").innerText()).match(/MFQ-\d{2}-\d{4}/)![0];
  await page.getByRole("button", { name: a.delete }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText(reg);
  await dialog.getByLabel(a.delete_confirm_label).fill("MFQ-00-0000");
  await dialog.getByRole("button", { name: a.delete }).click();
  await expect(dialog).toContainText(a.delete_mismatch);
  await dialog.getByLabel(a.delete_confirm_label).fill(reg.toLowerCase());
  await dialog.getByRole("button", { name: a.delete }).click();
  await expect(page).toHaveURL(/\/admin\/applications$/);
  await page.goto(`/admin/applications?q=${reg}`);
  await expect(page.locator("main")).toContainText(w.no_match);
  await context.close();
});

test("CSV: the selected rows, with the BOM and the form's labels, no token", async ({ browser }) => {
  const { context, page } = await as(browser, "super_admin");
  await page.goto("/admin/applications?status=passed");
  await page.locator("main label").filter({ hasText: w.select_page }).click();
  const count = await rows(page).count();
  await page.locator("main").getByRole("button", { name: w.bulk_export }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("menuitem", { name: w.export_selected.replace("{count}", bn(count)) }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^mfqi-applications-\d{4}-\d{2}-\d{2}\.csv$/);
  const text = readFileSync(await file.path(), "utf8");
  expect(text.charCodeAt(0)).toBe(0xfeff);
  const lines = text.slice(1).trimEnd().split("\r\n");
  expect(lines).toHaveLength(count + 1);
  expect(lines[0]).toContain(admin.csv.reg_no);
  expect(lines.slice(1).every((l) => l.includes("উত্তীর্ণ"))).toBe(true);
  expect(text).not.toMatch(/[0-9a-f]{64}/);
  await expect(page.getByText(w.export_done.replace("{count}", bn(count)))).toBeVisible();
  await context.close();
});

test("the email log lists what was sent, with its application", async ({ browser }) => {
  const { context, page } = await as(browser, "super_admin");
  await page.goto("/admin/emails");
  const main = page.locator("main");
  await expect(main).toContainText(admin.email_kinds.exam_schedule);
  await expect(main).toContainText(admin.email_status.sent);
  await page.getByLabel(admin.emails.filter_kind).selectOption("cancelled");
  await page.getByRole("button", { name: admin.emails.apply }).click();
  await expect(page).toHaveURL(/kind=cancelled/);
  await expect(main.locator("table tbody tr")).toHaveCount(1);
  await expect(main.locator("table tbody tr a[href^='/admin/applications/']")).toHaveCount(1);
  await page.getByLabel(admin.emails.filter_status).selectOption("failed");
  await page.getByRole("button", { name: admin.emails.apply }).click();
  await expect(main).toContainText(admin.emails.no_match);
  await context.close();
});

test("an admin schedules and contacts, but cannot export or delete", async ({ browser }) => {
  const { context, page } = await as(browser, "admin");
  await page.goto("/admin/applications");
  await expect(page.locator("main label").filter({ hasText: w.select_page })).toBeVisible();
  await expect(page.getByRole("button", { name: new RegExp(w.export_filter.split("{count}")[0]) })).toHaveCount(0);
  await page.locator("main label").filter({ hasText: w.select_page }).click();
  await expect(page.locator("main").getByRole("button", { name: w.bulk_schedule })).toBeVisible();
  await expect(page.locator("main").getByRole("button", { name: w.bulk_export })).toHaveCount(0);
  await openFirst(page, "status=cancelled");
  await expect(page.getByRole("button", { name: a.restore })).toBeVisible();
  await expect(page.getByRole("button", { name: a.delete })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: a.history_title })).toBeVisible();
  await page.goto("/admin/emails");
  await expect(page.locator("main")).not.toContainText(admin.common.no_permission_title);
  await context.close();
});

test("an examiner reads the list and a profile, and changes nothing", async ({ browser }) => {
  const { context, page } = await as(browser, "examiner");
  await page.goto("/admin/applications");
  await expect(rows(page)).toHaveCount(25);
  await expect(page.locator("main input[type=checkbox], main [role=checkbox]")).toHaveCount(0);
  await expect(page.locator("main").getByRole("button", { name: new RegExp(w.action_email) })).toHaveCount(0);
  await openFirst(page, "status=pending");
  for (const name of [a.schedule, a.cancel, a.delete, a.email_again, admin.common.save]) await expect(page.getByRole("button", { name })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: a.history_title })).toHaveCount(0);
  await page.goto("/admin/emails");
  await expect(page.locator("main")).toContainText(admin.common.no_permission_title);
  await context.close();
});

test("at 375 the list is cards and the profile puts the next action first", async ({ browser }) => {
  const { context, page } = await as(browser, "super_admin", 375);
  await page.goto("/admin/applications");
  await expect(page.locator("main table")).toBeHidden();
  await expect(page.locator("main ul > li").first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await page.locator("main ul > li a[href^='/admin/applications/']").first().click();
  await expect(page.getByRole("link", { name: a.back })).toBeVisible();
  // Shown first on a phone (CSS order), above the form's first section.
  const next = await page.getByRole("heading", { name: a.next_title }).boundingBox();
  const section = await page.locator("main h2").filter({ hasNotText: a.next_title }).first().boundingBox();
  expect(next!.y).toBeLessThan(section!.y);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await context.close();
});
