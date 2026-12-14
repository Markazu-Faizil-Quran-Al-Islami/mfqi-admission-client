import { expect, test, type Browser, type Page } from "@playwright/test";

import admin from "../../content/admin.json";
import messages from "../../content/messages.json";
import statusPage from "../../content/pages/status.json";
import { totp } from "./totp";

// Phase 7 end to end, for each role: the examiner enters results and marks an absent on the exam
// day; the family sees "exam done" on /status with no marks; the admin publishes the date's
// results (emails with the result sheet) and confirms an enrolment; the family then sees the
// result, the class and the result sheet; the super admin reads the dashboard (charts and their
// tables, recent activity) and the audit log. Against the stand-in with the sample applications:
//   STAND_IN_SAMPLES=200 node node_modules/tsx/dist/cli.mjs tests/e2e/supabase-stand-in.ts
//   (build and start the app as tests/e2e/admin.spec.ts says, with MAIL_CAPTURE_DIR=<folder>)
//   E2E_STAND_IN=http://127.0.0.1:54399 E2E_BASE_URL=http://localhost:3100 npx playwright test results.spec
// What it cannot prove: real SMTP delivery; /status's per-IP limit (the local server sees no
// client address; the unit test covers the limit); Cloudflare's real Turnstile verdict.

const STAND_IN = process.env.E2E_STAND_IN ?? "";
test.skip(!STAND_IN, "needs the Supabase stand-in (E2E_STAND_IN)");
test.describe.configure({ mode: "serial" });

const e = admin.exams;
const stamp = Date.now().toString().slice(-6);
const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });

type Member = { email: string; secret: string; state?: string };
const members: Record<"super_admin" | "admin" | "examiner", Member> = {
  super_admin: { email: `res-super-${stamp}@stand-in.test`, secret: "" },
  admin: { email: `res-admin-${stamp}@stand-in.test`, secret: "" },
  examiner: { email: `res-examiner-${stamp}@stand-in.test`, secret: "" },
};
type Sample = { id: string; reg_no: string; student_name: string; guardian_mobile: string };
let pass: Sample, fail: Sample, away: Sample;

test.beforeAll(async () => {
  if (!STAND_IN) return;
  for (const [role, m] of Object.entries(members)) {
    const r = await fetch(`${STAND_IN}/__test/staff`, { method: "POST", body: JSON.stringify({ email: m.email, role, name: `${role} ${stamp}` }) });
    m.secret = ((await r.json()) as { secret: string }).secret;
  }
  const r = await fetch(`${STAND_IN}/__test/exam-today`, { method: "POST", body: JSON.stringify({ count: 3 }) });
  [pass, fail, away] = (await r.json()) as Sample[];
});

async function as(browser: Browser, role: keyof typeof members, width = 1440) {
  const m = members[role];
  const context = await browser.newContext({ viewport: { width, height: width < 760 ? 812 : 900 }, storageState: m.state ? JSON.parse(m.state) : undefined });
  const page = await context.newPage();
  if (!m.state) {
    await page.goto("/admin/login");
    await page.getByLabel(admin.login.email).fill(m.email);
    await page.locator("input[name=password]").fill(m.secret);
    await expect(page.locator("input[name=cf-turnstile-response]")).not.toHaveValue("", { timeout: 30_000 });
    await page.getByRole("button", { name: admin.login.submit }).click();
    await expect(page).toHaveURL(/\/admin\/mfa\/setup$/);
    const secret = (await page.locator("p.select-all").innerText()).trim();
    await page.getByLabel(admin.mfa.code).fill(totp(secret));
    await page.getByRole("button", { name: admin.mfa_setup.submit }).click();
    await expect(page).toHaveURL(/\/admin$/);
    m.state = JSON.stringify(await context.storageState());
  }
  return { context, page };
}

const emailLog = async () => (await (await fetch(`${STAND_IN}/__test/email-log`)).json()) as { kind: string; status: string; application_id: string | null }[];
const card = (page: Page, s: Sample) => page.locator("main li").filter({ hasText: s.reg_no });
const field = (f: string, s: Sample) => e.field_of.replace("{field}", f).replace("{name}", s.student_name);

async function lookUp(page: Page, s: Sample, mobile = s.guardian_mobile) {
  await page.goto(`/status?reg=${s.reg_no}`);
  await expect(page.getByLabel(statusPage.reg_no.label)).toHaveValue(s.reg_no);
  await page.getByLabel(statusPage.mobile.label).fill(mobile);
  await expect(page.locator("input[name=cf-turnstile-response]")).not.toHaveValue("", { timeout: 30_000 });
  await page.getByRole("button", { name: statusPage.submit }).click();
}

test("the examiner enters a pass and a fail and marks an absent; no bulk buttons", async ({ browser }) => {
  const { context, page } = await as(browser, "examiner");
  await page.goto(`/admin/exams?date=${today}`);
  await expect(page.getByRole("button", { name: e.publish_all })).toHaveCount(0);
  await expect(page.getByRole("button", { name: e.absent_all })).toHaveCount(0);

  // A pass: marks, total from settings, the class applied for, the deadline from settings.
  const p = card(page, pass);
  await expect(p.getByLabel(field(e.columns.total, pass))).toHaveValue("100");
  await p.getByLabel(field(e.columns.marks, pass)).fill("৮০");
  await p.getByLabel(field(e.columns.outcome, pass)).selectOption("passed");
  await expect(p.getByLabel(field(e.columns.deadline, pass))).not.toHaveValue("");
  await p.getByRole("button", { name: field(e.save, pass) }).click();
  await expect(p.getByRole("status").filter({ hasText: e.saved_mark })).toBeVisible();
  await expect(p.getByText(messages.status_labels.passed, { exact: true }).first()).toBeVisible();

  // Marks above the total are refused, in Bengali, on the field.
  const f = card(page, fail);
  await f.getByLabel(field(e.columns.marks, fail)).fill("120");
  await f.getByLabel(field(e.columns.outcome, fail)).selectOption("failed");
  await f.getByRole("button", { name: field(e.save, fail) }).click();
  await expect(f.getByText(admin.results.marks_invalid)).toBeVisible();
  await f.getByLabel(field(e.columns.marks, fail)).fill("30");
  await f.getByRole("button", { name: field(e.save, fail) }).click();
  await expect(f.getByRole("status").filter({ hasText: e.saved_mark })).toBeVisible();

  // Absent: asks first, then the status and the cancellation email.
  const a = card(page, away);
  await a.getByText(e.absent, { exact: true }).click();
  await a.getByRole("button", { name: e.mark_absent }).click();
  const dialog = page.getByRole("dialog", { name: e.mark_absent_title.replace("{name}", away.student_name) });
  await dialog.getByRole("button", { name: e.mark_absent }).click();
  await expect(card(page, away).getByText(messages.status_labels.absent, { exact: true }).first()).toBeVisible();
  await expect.poll(async () => (await emailLog()).some((l) => l.application_id === away.id && l.kind === "absent_cancelled")).toBe(true);

  // The examiner has no audit log.
  await page.goto("/admin/audit");
  await expect(page.getByText(admin.common.no_permission_title)).toBeVisible();
  await context.close();
});

test("the family: a wrong pair gets one message; before publication no marks", async ({ page }) => {
  await lookUp(page, pass, "01999999999");
  await expect(page.locator("main").getByRole("alert")).toHaveText(statusPage.not_found);

  await lookUp(page, pass);
  await expect(page.getByRole("heading", { level: 2, name: pass.student_name })).toBeFocused();
  await expect(page.getByText(messages.status_labels.exam_done, { exact: true })).toBeVisible();
  await expect(page.getByText(statusPage.result.marks)).toHaveCount(0);
  await expect(page.getByRole("link", { name: statusPage.result.pdf_result })).toHaveCount(0);
  await expect(page.locator("li[aria-current=step]")).toContainText(statusPage.steps.items[3]);
});

test("the admin publishes the date's results and confirms an enrolment", async ({ browser }) => {
  const { context, page } = await as(browser, "admin");
  await page.goto(`/admin/exams?date=${today}`);
  await page.getByRole("button", { name: e.publish_all }).click();
  const dialog = page.getByRole("dialog", { name: e.publish_all });
  await expect(dialog.getByText(/ফলাফল প্রকাশ হবে/)).toBeVisible();
  await dialog.getByRole("button", { name: e.start }).click();
  await expect(dialog.getByText(admin.schedule.summary_title)).toBeVisible({ timeout: 60_000 });
  await dialog.getByRole("button", { name: admin.common.close }).first().click();
  const log = await emailLog();
  expect(log.some((l) => l.application_id === pass.id && l.kind === "result_passed")).toBe(true);
  expect(log.some((l) => l.application_id === fail.id && l.kind === "result_failed")).toBe(true);

  // A published result is shown, not edited.
  await page.goto(`/admin/exams?date=${today}`);
  await expect(card(page, pass).getByText(e.published_mark)).toBeVisible();
  await expect(card(page, pass).getByRole("button", { name: field(e.save, pass) })).toHaveCount(0);

  // Enrolment from the profile.
  await page.goto(`/admin/applications/${pass.id}`);
  await page.getByRole("button", { name: admin.enrol.action }).click();
  const enrol = page.getByRole("dialog", { name: admin.enrol.title });
  await enrol.getByLabel(admin.enrol.admission_no).fill("১০১");
  await enrol.getByLabel(admin.enrol.receipt_no).fill("R-55");
  await enrol.getByRole("button", { name: admin.enrol.submit }).click();
  await expect(page.getByText(admin.enrol.done).first()).toBeVisible();
  await expect(page.locator("main").getByText(messages.status_labels.admitted).first()).toBeVisible();
  await expect.poll(async () => (await emailLog()).some((l) => l.application_id === pass.id && l.kind === "admission_confirmed")).toBe(true);

  // The admin's dashboard has no recent activity (the audit log is the super admin's).
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: admin.dashboard.breakdown_title })).toBeVisible();
  await expect(page.getByRole("heading", { name: admin.dashboard.activity_title })).toHaveCount(0);
  await context.close();
});

test("the family after publication: the result, the class, the result sheet", async ({ page }) => {
  await lookUp(page, pass);
  await expect(page.getByText(messages.status_labels.admitted, { exact: true })).toBeVisible();
  await expect(page.getByText("৮০ / ১০০")).toBeVisible();
  // দাখেলা নং was typed in Bengali digits; it is stored and shown in Latin digits, as written in the register.
  const no = page.locator("dl > div").filter({ has: page.locator("dt", { hasText: statusPage.result.admission_no }) }).locator("dd");
  await expect(no).toHaveText("101");
  const href = await page.getByRole("link", { name: statusPage.result.pdf_result }).getAttribute("href");
  const pdf = await page.request.get(href!);
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()["content-type"]).toContain("application/pdf");

  await page.getByRole("button", { name: statusPage.result.again }).click();
  await lookUp(page, fail);
  await expect(page.getByText(messages.status_labels.failed, { exact: true })).toBeVisible();
  const steps = page.locator("section[aria-labelledby=steps-title] ol > li");
  await expect(steps).toHaveCount(5);
  await expect(steps.last()).toContainText(statusPage.steps.state.stopped);
});

test("the super admin: dashboard charts with table views, recent activity, the audit log", async ({ browser }) => {
  const { context, page } = await as(browser, "super_admin");
  const d = admin.dashboard;
  await page.goto("/admin");
  for (const h of [d.breakdown_title, d.status_title, d.weekly_title, d.department_title, d.status_chart_title, d.division_title, d.funnel_title, d.today_title, d.activity_title, d.recent_title]) {
    await expect(page.getByRole("heading", { name: h, exact: true })).toBeVisible();
  }
  await expect(page.locator(".recharts-surface").first()).toBeVisible();
  await page.getByRole("button", { name: `${d.table_view}: ${d.weekly_title}` }).click();
  const weekly = page.locator("section").filter({ has: page.getByRole("heading", { name: d.weekly_title }) }).last();
  await expect(page.getByRole("button", { name: `${d.chart_view}: ${d.weekly_title}` })).toBeVisible();
  await expect(weekly.locator("table")).toBeVisible();
  await expect(weekly.getByRole("columnheader", { name: d.columns.week })).toBeVisible();

  await page.getByRole("link", { name: d.activity_all }).click();
  await expect(page).toHaveURL(/\/admin\/audit$/);
  await expect(page.locator("main table tbody tr").first()).toBeVisible();
  await page.getByLabel(admin.audit.filter_action).selectOption("result_published");
  await page.getByRole("button", { name: admin.audit.apply }).click();
  await expect(page).toHaveURL(/action=result_published/);
  const cells = page.locator("main table tbody tr td:nth-child(3)");
  await expect(cells.first()).toHaveText(admin.audit_actions.result_published);
  for (const t of await cells.allInnerTexts()) expect(t).toBe(admin.audit_actions.result_published);
  await context.close();
});

test("the success page links to /status with the number", async ({ page }) => {
  const r = await fetch(`${STAND_IN}/__test/last-application`);
  const { application } = (await r.json()) as { application: { reg_no: string } | null };
  test.skip(!application, "no application in the stand-in");
  // The success page reads the number from this browser's session; put it there as the form does.
  await page.goto("/apply/success?token=x");
  await page.evaluate((reg) => sessionStorage.setItem("mfqi-reg-x", reg), application!.reg_no);
  await page.goto("/apply/success?token=x");
  await expect(page.getByRole("link", { name: "আবেদনের অবস্থা দেখুন" })).toHaveAttribute("href", `/status?reg=${application!.reg_no}`);
});
