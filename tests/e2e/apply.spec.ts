import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import applyPage from "../../content/pages/apply.json";
import form from "../../content/form.json";
import pledges from "../../content/pledges.json";

// The admission form end to end (Phase 3): fill the whole form at 375 and 1440 wide, in light and
// dark mode, submit, and check the registration number against the database. It needs the
// Supabase stand-in (tests/e2e/supabase-stand-in.ts) and an app built against it:
//
//   npx tsx tests/e2e/supabase-stand-in.ts                      (keep it running)
//   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54399 SUPABASE_SECRET_KEY=stand-in \
//   NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA \
//   TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA npm run build
//   (same variables) npx next start -p 3100
//   E2E_STAND_IN=http://127.0.0.1:54399 E2E_BASE_URL=http://localhost:3100 npx playwright test apply
//
// Phase 4: start the app with MAIL_CAPTURE_DIR=<folder> and E2E_MAIL_DIR=<same folder> for the
// test: the registration email is then captured there with its PDF and logged "sent". With
// SMTP_HOST=127.0.0.1 SMTP_PORT=54398 SMTP_SECURE=false SMTP_USER=x SMTP_PASSWORD=wrong instead
// (the stand-in's refusing SMTP) and E2E_EMAIL_EXPECT=failed, the email is logged "failed" and
// the application is still saved.
//
// Without E2E_STAND_IN the tests are skipped (CI has no stand-in).
const STAND_IN = process.env.E2E_STAND_IN;
const MAIL_DIR = process.env.E2E_MAIL_DIR;
const EMAIL_EXPECT = process.env.E2E_EMAIL_EXPECT ?? "sent";
test.skip(!STAND_IN, "needs the Supabase stand-in (see the top of this file)");
test.use({ reducedMotion: "reduce" });

// New mobile numbers on every test run: the same student with the same mobile is refused as a
// duplicate (the database keeps the earlier runs while the stand-in runs).
const stamp = String(Date.now()).slice(-7);
const RUNS = [
  { width: 375, height: 812, scheme: "light", mobile: `0171${stamp}` },
  { width: 375, height: 812, scheme: "dark", mobile: `0182${stamp}` },
  { width: 1440, height: 900, scheme: "light", mobile: `0193${stamp}` },
  { width: 1440, height: 900, scheme: "dark", mobile: `0164${stamp}` },
] as const;

async function fillForm(page: Page, mobile: string) {
  await page.getByText("নতুন", { exact: true }).click();
  await page.getByText("আবাসিক", { exact: true }).click();
  await page.locator("#department_id").selectOption({ label: "কিতাব বিভাগ" });
  await page.locator("#class_level_id").selectOption({ label: "মিজান" });

  await page.locator("#student_name").fill("মুহাম্মাদ আব্দুল্লাহ");
  await page.locator("#dob_day").selectOption("5");
  await page.locator("#dob_month").selectOption("3");
  await page.locator("#dob_year").selectOption("2014");
  await expect(page.getByText(/বয়স: .+ বছর/)).toBeVisible();
  await page.locator("#birth_reg_no").fill("২০১৪২৬৯২৫০১২৩৪৫৬৭");
  await page.locator("#photo").setInputFiles("public/images/brand/logo.jpg");
  await expect(page.locator("#section-student img")).toBeVisible();
  await page.locator("#father_name").fill("আব্দুর রহমান");
  await page.locator("#mother_name").fill("ফাতিমা খাতুন");

  await page.locator("#guardian_name").fill("আব্দুর রহমান");
  await page.locator("#guardian_relation").selectOption("পিতা");
  // Bengali digits and a leading +88 are accepted and turned into 01XXXXXXXXX.
  await page.locator("#guardian_mobile").pressSequentially(`+88${mobile.replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)])}`);
  await expect(page.locator("#guardian_mobile")).toHaveValue(mobile);
  await page.locator("#guardian_mobile_confirm").fill(mobile);
  await page.getByText("মোবাইল নম্বরটিই WhatsApp নম্বর").click();
  await page.locator("#email").fill("family@example.com");

  await page.locator("#perm_division").selectOption("ঢাকা");
  await page.locator("#perm_district").selectOption("ঢাকা");
  await page.locator("#perm_upazila").fill("মিরপুর");
  await page.locator("#perm_post_office").fill("মিরপুর");
  await page.locator("#perm_address").fill("৬৭/১ হরিরামপুর");
  await page.locator("#section-present_address input[name=same_as_permanent]").check();

  await page.locator("#student_pledge").check();
  await page.locator("#guardian_pledge").check();
}

for (const [i, run] of RUNS.entries()) {
  test(`fills and submits the form at ${run.width} in ${run.scheme} mode`, async ({ browser, request }) => {
    // Each run comes from its own address (a documentation range), so the action's per-IP limit
    // (6 in 10 minutes) does not stop repeated test runs. `next start` trusts this header; on
    // Vercel the platform sets it and a visitor cannot.
    const context = await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": `198.51.100.${(Number(stamp) % 50) * 4 + i + 1}` } });
    const page = await context.newPage();
    await page.setViewportSize({ width: run.width, height: run.height });
    await page.emulateMedia({ colorScheme: run.scheme });
    await page.goto("/apply");
    await page.evaluate(() => sessionStorage.clear());
    await page.reload();

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("ভর্তি পরীক্ষার নিবন্ধন ২০২৭");

    if (run.width === 375 && run.scheme === "light") {
      // An empty submit: the summary lists the fields and focus goes to the first one.
      await page.getByRole("button", { name: "আবেদন জমা দিন" }).click();
      await expect(page.getByRole("alert").first()).toContainText("কিছু তথ্য ঠিক নেই");
      await expect(page.locator("input[name=admission_type]").first()).toBeFocused();

      // Placeholders (owner, 2026-12-13): each text field shows its sample value from content,
      // yet a field showing only its placeholder is empty, fails "required" and stays out of the draft.
      for (const f of form.sections.flatMap((s) => s.fields as { column: string; type: string; placeholder?: string }[])) {
        if (!["text", "tel", "email"].includes(f.type)) continue;
        await expect(page.locator(`input[name=${f.column}]`)).toHaveAttribute("placeholder", f.placeholder!);
      }
      await expect(page.locator("#guardian_mobile_confirm")).toHaveAttribute("placeholder", "01XXXXXXXXX");
      await expect(page.locator("#student_name")).toHaveValue("");
      await expect(page.locator("#student_name")).toHaveAttribute("aria-invalid", "true");
      await page.locator("#guardian_relation").selectOption("পিতা");
      await expect.poll(() => page.evaluate(() => sessionStorage.getItem("mfqi-apply-draft") ?? "")).toContain("পিতা");
      const draft = await page.evaluate(() => sessionStorage.getItem("mfqi-apply-draft") ?? "");
      expect(draft).not.toContain("যেমন");
      expect(draft).not.toContain("01XXXXXXXXX");
    }

    await fillForm(page, run.mobile);
    // Every field is right now: no summary, and nothing wider than the screen.
    await expect(page.locator("#form-summary")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(run.width);

    // Turnstile's testing key answers at once; wait for its token.
    await expect(page.locator("input[name=cf-turnstile-response]")).not.toHaveValue("", { timeout: 30_000 });

    const axe = await new AxeBuilder({ page }).exclude("iframe").analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);

    await page.screenshot({ path: `test-results/apply-${run.width}-${run.scheme}.png`, fullPage: true });
    await page.getByRole("button", { name: "আবেদন জমা দিন" }).click();

    await page.waitForURL(/\/apply\/success\?token=[0-9a-f]{64}$/, { timeout: 30_000 });
    const regNo = page.locator("p[dir=ltr]");
    await expect(regNo).toHaveText(/^MFQ-\d{2}-\d{4}$/);
    await page.screenshot({ path: `test-results/apply-success-${run.width}-${run.scheme}.png`, fullPage: true });

    const { application, photos } = (await (await request.get(`${STAND_IN}/__test/last-application`)).json()) as {
      application: Record<string, string>;
      photos: [string, number][];
    };
    expect(application).toMatchObject({
      reg_no: await regNo.textContent(),
      guardian_mobile: run.mobile,
      whatsapp: run.mobile,
      email: "family@example.com",
      date_of_birth: "2014-03-05",
      department: "কিতাব বিভাগ",
      class_level: "মিজান",
      pres_address: "৬৭/১ হরিরামপুর",
    });
    expect(application.photo_path).toMatch(/^\d{2}\/[0-9a-f-]{36}\.jpg$/);
    expect(photos.map(([p]) => p)).toContain(`applicant-photos/${application.photo_path}`);

    // Phase 4: the PDF button and the sentence about the copy sent by email.
    const token = new URL(page.url()).searchParams.get("token") ?? "";
    const download = page.getByRole("link", { name: form.success.download_button });
    await expect(download).toHaveAttribute("href", `/api/pdf/application/${token}`);
    await expect(page.getByText(form.success.body.copy_sent)).toBeVisible();

    const pdf = await request.get(`/api/pdf/application/${token}`);
    expect(pdf.status()).toBe(200);
    expect(pdf.headers()["content-type"]).toBe("application/pdf");
    expect(pdf.headers()["cache-control"]).toBe("private, no-store");
    expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
    expect((await request.get(`/api/pdf/application/${"0".repeat(64)}`)).status()).toBe(404);
    expect((await request.get("/api/pdf/application/short")).status()).toBe(404);
    // No result is published yet: the result sheet is refused.
    expect((await request.get(`/api/pdf/result/${token}`)).status()).toBe(404);

    // The registration email, sent after the answer: logged, and the application saved either way.
    await expect
      .poll(async () => {
        const log = (await (await request.get(`${STAND_IN}/__test/email-log`)).json()) as { application_id: string; kind: string; status: string }[];
        return log.find((r) => r.application_id === application.id)?.status ?? null;
      }, { timeout: 30_000 })
      .toBe(EMAIL_EXPECT);
    if (MAIL_DIR && EMAIL_EXPECT === "sent") {
      const { readdirSync, readFileSync } = await import("node:fs");
      const eml = readdirSync(MAIL_DIR)
        .filter((f) => f.endsWith(".eml"))
        .map((f) => readFileSync(`${MAIL_DIR}/${f}`, "utf8"))
        .find((t) => t.includes(`filename=${application.reg_no}.pdf`));
      expect(eml, "captured email with the PDF").toBeTruthy();
      expect(eml).toContain("Content-Type: application/pdf");
      expect(eml).toContain("To: family@example.com");
    }

    // The token alone, in a fresh session, finds the same number (findApplication).
    const url = page.url();
    await page.evaluate(() => sessionStorage.clear());
    await page.goto(url);
    await expect(page.locator("p[dir=ltr]")).toHaveText(application.reg_no);
    await context.close();
  });
}

test("a form opened before registration closed gets the closed notice on submit", async ({ browser, request }) => {
  const context = await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": `198.51.100.${(Number(stamp) % 50) * 4 + 201}` } });
  const page = await context.newPage();
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/apply");
  await page.evaluate(() => sessionStorage.clear());
  await page.reload();
  await fillForm(page, `0155${stamp}`);
  await expect(page.locator("input[name=cf-turnstile-response]")).not.toHaveValue("", { timeout: 30_000 });
  await request.post(`${STAND_IN}/__test/registration`, { data: { open: false } });
  try {
    await page.getByRole("button", { name: "আবেদন জমা দিন" }).click();
    const notice = page.locator("section[aria-labelledby=closed-title]");
    await expect(notice.getByRole("heading")).toHaveText(form.closed.title);
    await expect(notice).toContainText(form.closed.message);
    await expect(notice.locator("dl > div")).toHaveCount(2);
    await expect(notice.locator("dd a[href^='tel:+8801']")).toHaveCount(3);
    // The page now matches the closed page: the parts that belong to an open registration are
    // hidden too (queue item 3), and the page is back at its top.
    const main = page.locator("main");
    for (const gone of [applyPage.registration.open, applyPage.intro.text, applyPage.steps.heading, applyPage.bring.heading, pledges.application_statement]) {
      await expect(main.getByText(gone, { exact: false })).toBeHidden();
    }
    await expect(main.locator("form")).toHaveCount(0);
    await expect(main.getByRole("heading", { level: 1 })).toBeVisible();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  } finally {
    await request.post(`${STAND_IN}/__test/registration`, { data: { open: true } });
    await context.close();
  }
});
