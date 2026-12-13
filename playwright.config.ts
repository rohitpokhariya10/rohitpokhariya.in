import { defineConfig, devices } from "@playwright/test";

/**
 * E2E runs against the production build (`npm run build` first; `npm run test:e2e` does it).
 * Two servers share the build:
 *  - 3200: mail provider mocked (never sends), to test success and failure
 *  - 3201: no mail configuration, to test the honest mailto fallback
 */
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 45_000,
  expect: { timeout: 7_000 },
  fullyParallel: true,
  workers: 4,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3200",
    channel: "chrome",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel: "chrome", viewport: { width: 1363, height: 936 } } },
    { name: "mobile", use: { ...devices["Pixel 7"], channel: "chrome", viewport: { width: 390, height: 844 } }, grep: /@mobile/ },
  ],
  webServer: [
    {
      command: "npx next start -p 3200",
      url: "http://localhost:3200/robots.txt",
      reuseExistingServer: false,
      env: { MAIL_PROVIDER: "mock", MAIL_FROM: "portfolio@example.test", CONTACT_RATE_LIMIT: "100" },
    },
    {
      command: "npx next start -p 3201",
      url: "http://localhost:3201/robots.txt",
      reuseExistingServer: false,
      env: { MAIL_PROVIDER: "", MAIL_FROM: "", RESEND_API_KEY: "" },
    },
  ],
});
