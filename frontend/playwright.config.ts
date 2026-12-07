import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: process.env["CI"] ? 2 : 0,
  reporter: [["html", { open: "never" }], ["list"]],
  use: {
    baseURL: process.env["E2E_BASE_URL"] || "http://127.0.0.1:8000",
    headless: process.env["PLAYWRIGHT_HEADED"] !== "1",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "php ../backend/artisan serve --host=127.0.0.1 --port=8000",
    url: "http://127.0.0.1:8000/up",
    reuseExistingServer: true,
    timeout: 60000,
  },
});
