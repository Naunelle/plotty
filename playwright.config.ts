import { defineConfig, devices } from "@playwright/test";

const PORT = 4179;

export default defineConfig({
  testDir: "e2e",
  outputDir: "node_modules/.tmp/playwright",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}/plotty/`,
    actionTimeout: 4000,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Tests the production build, so build first.
  webServer: {
    command: `npx vp preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/plotty/`,
    reuseExistingServer: false,
  },
});
