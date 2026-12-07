import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3105",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile-chrome", use: { ...devices["Pixel 5"] } },
  ],
  webServer: [
    {
      command: "npm run start -- -p 3105",
      url: "http://localhost:3105",
      reuseExistingServer: true,
      timeout: 120000,
    },
    {
      command: "python3 -m http.server 6006 --directory storybook-static",
      url: "http://localhost:6006/iframe.html",
      reuseExistingServer: !process.env.CI,
      timeout: 30000,
    },
  ],
});
