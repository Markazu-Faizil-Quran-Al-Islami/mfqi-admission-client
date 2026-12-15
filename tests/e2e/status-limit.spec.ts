import { expect, test } from "@playwright/test";

import form from "../../content/form.json";
import statusPage from "../../content/pages/status.json";

// docs/06-SECURITY.md, pre-launch check 6: on /status a right number with a wrong mobile gets the
// generic message, and the 16th try within 10 minutes from one IP is refused. The browser sends
// its own made-up IP (a documentation address), so the count starts at zero and no other test or
// visitor of this server shares it. Needs the stand-in, like the other /status tests:
//   E2E_STAND_IN=http://127.0.0.1:54399 E2E_BASE_URL=http://localhost:3100 npx playwright test status-limit
const STAND_IN = process.env.E2E_STAND_IN ?? "";
test.skip(!STAND_IN, "needs the Supabase stand-in (E2E_STAND_IN)");

test("15 wrong pairs get the generic message; the 16th within 10 minutes is refused", async ({ browser }) => {
  test.setTimeout(300_000);
  const ip = `203.0.113.${1 + Math.floor(Math.random() * 250)}`;
  const context = await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": ip } });
  const page = await context.newPage();
  const sample = (await (await fetch(`${STAND_IN}/__test/last-application`)).json()) as { reg_no?: string } | null;
  const reg = sample?.reg_no ?? "MFQ-26-0001";

  const answers: string[] = [];
  for (let i = 1; i <= 16; i++) {
    await page.goto(`/status?reg=${reg}`);
    await page.getByLabel(statusPage.mobile.label).fill("01999999999");
    await expect(page.locator("input[name=cf-turnstile-response]")).not.toHaveValue("", { timeout: 30_000 });
    await page.waitForTimeout(3_200); // the form's minimum fill time
    await page.getByRole("button", { name: statusPage.submit }).click();
    const alert = page.locator("main").getByRole("alert");
    await expect(alert).toBeVisible({ timeout: 30_000 });
    answers.push((await alert.innerText()).trim());
  }
  expect(answers.slice(0, 15)).toEqual(Array(15).fill(statusPage.not_found));
  expect(answers[15]).toBe(form.messages.server.rate_limit);
  await context.close();
});
