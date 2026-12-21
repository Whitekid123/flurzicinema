
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  fullyParallel: false,
  timeout: 45000,

  use: {
    reducedMotion: "no-preference",
    baseURL:
      process.env.PLAYWRIGHT_BASE_URL ||
      "http://127.0.0.1:3000",

    launchOptions: process.env.CHROME_PATH
      ? {executablePath: process.env.CHROME_PATH}
      : undefined,

    trace: "retain-on-failure",
  },

  reporter: [["list"]],
});
