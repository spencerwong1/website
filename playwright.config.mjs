import { defineConfig, devices } from "@playwright/test";

// A separate port from `npm start`, so tests never hit another worktree's server.
const port = 8123;

export default defineConfig({
  testDir: "tests",
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${port}/website/`,
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    {
      name: "laptop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 720 } },
    },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
    {
      name: "small-phone",
      use: { ...devices["Pixel 7"], viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true },
    },
  ],
  webServer: {
    command: "node tests/server.mjs",
    env: { PORT: String(port) },
    url: `http://localhost:${port}/website/`,
    reuseExistingServer: false,
  },
});
