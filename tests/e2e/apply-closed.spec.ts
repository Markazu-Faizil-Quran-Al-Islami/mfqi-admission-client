import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import form from "../../content/form.json";
import applyPage from "../../content/pages/apply.json";
import pledges from "../../content/pledges.json";

// /apply while registration is closed (owner, 2026-12-13): only the header block and one notice.
// Run against a build without the Supabase secret, which shows the page closed (npm run build;
// E2E_BASE_URL=http://localhost:3100 npx playwright test apply-closed). Skipped with the stand-in,
// whose build is open.
test.skip(Boolean(process.env.E2E_STAND_IN), "the stand-in's build shows the form open");
test.use({ reducedMotion: "reduce" });

const RUNS = [
  { width: 375, height: 812, scheme: "light" },
  { width: 375, height: 812, scheme: "dark" },
  { width: 1440, height: 900, scheme: "light" },
  { width: 1440, height: 900, scheme: "dark" },
] as const;

for (const run of RUNS) {
  test(`the closed page at ${run.width} in ${run.scheme} mode`, async ({ page }) => {
    await page.setViewportSize({ width: run.width, height: run.height });
    await page.emulateMedia({ colorScheme: run.scheme });
    await page.goto("/apply");
    const main = page.locator("main");

    await expect(page.getByRole("heading", { level: 1 })).toHaveText(new RegExp(`^${form.title}`));
    const notice = main.locator("section[aria-labelledby=closed-title]");
    await expect(notice.getByRole("heading", { level: 2 })).toHaveText(form.closed.title);
    await expect(notice).toContainText(form.closed.message);
    expect(await notice.locator("a[href^='tel:+8801']").count()).toBeGreaterThan(0);

    // Nothing else: no form, pill, intro, steps, "keep ready" list or statement.
    await expect(main.locator("form")).toHaveCount(0);
    for (const gone of [applyPage.registration.open, applyPage.intro.text, applyPage.steps.heading, applyPage.bring.heading, pledges.application_statement]) {
      await expect(main.getByText(gone, { exact: false })).toHaveCount(0);
    }
    await expect(main.getByRole("heading")).toHaveCount(2);
    // The closed wording once: the word "বন্ধ" appears only in the notice's title ("নিবন্ধন"
    // contains the same letters, so the word is matched on its own).
    expect(((await main.innerText()).match(/(?<![\u0980-\u09FF])বন্ধ(?![\u0980-\u09FF])/g) ?? []).length).toBe(1);

    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(run.width);
    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    await page.screenshot({ path: `test-results/apply-closed-${run.width}-${run.scheme}.png`, fullPage: true });
  });
}
