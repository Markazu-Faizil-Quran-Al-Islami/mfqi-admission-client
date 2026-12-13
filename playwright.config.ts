import { defineConfig, devices } from "@playwright/test";

// Browser tests (npm run e2e) against a production server: `npm run build` first. E2E_BASE_URL
// points them at a server already running (for example http://localhost:3100); otherwise
// Playwright starts `npm run start` on port 3000.
const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  // A whole-page scroll takes a while, and the first page from a freshly started server more.
  timeout: 90_000,
  reporter: "list",
  use: { baseURL, ...devices["Desktop Chrome"] },
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : { command: "npm run start", url: baseURL, reuseExistingServer: true, timeout: 120_000 },
});
