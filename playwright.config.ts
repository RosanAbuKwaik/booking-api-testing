import { defineConfig } from "@playwright/test";

const port = 3077;
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL },
  webServer: {
    command: "node bin/www",
    cwd: ".api",
    env: { PORT: String(port), SEED: "true" },
    url: `${baseURL}/ping`,
    reuseExistingServer: false,
  },
});
