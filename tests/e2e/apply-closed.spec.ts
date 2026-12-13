import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import form from "../../content/form.json";
import homeBn from "../../content/home/bn.json";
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
    // The numbers by department, as on the home page's card: name on top, its numbers under it.
    const rows = homeBn.admission.phones.rows;
    const groups = notice.locator("dl > div");
    await expect(groups).toHaveCount(rows.length);
    const tops: number[][] = [];
    for (const [i, row] of rows.entries()) {
      await expect(groups.nth(i).locator("dt")).toHaveText(row.label);
      const links = groups.nth(i).locator("dd a[href^='tel:+8801']");
      await expect(links).toHaveText(row.numbers);
      const boxes = await links.evaluateAll((as) => as.map((a) => a.getBoundingClientRect()).map((r) => ({ top: r.top, height: r.height })));
      for (const b of boxes) expect(b.height).toBeGreaterThanOrEqual(44);
      tops.push(boxes.map((b) => Math.round(b.top)));
    }
    // Each department's numbers on one line; on desktop all of them on one line, on phones one
    // department under the other.
    for (const t of tops) expect(new Set(t).size).toBe(1);
    if (run.width >= 761) expect(new Set(tops.flat()).size).toBe(1);
    else expect(tops[1][0]).toBeGreaterThan(tops[0][0]);
    const card = await notice.boundingBox();
    for (const box of await notice.locator("dl > div").evaluateAll((ds) => ds.map((d) => d.getBoundingClientRect()))) {
      expect(box.left).toBeGreaterThanOrEqual(card!.x);
      expect(box.right).toBeLessThanOrEqual(card!.x + card!.width);
    }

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
