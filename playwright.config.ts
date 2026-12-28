import path from "node:path";
import { defineConfig, devices } from "@playwright/test";
import { FULL, fullEnv, PLAIN, plainEnv, TEST_DB } from "./tests/support/env";

/**
 * Two servers, because the site has two states worth testing:
 *  - plain: no database, payment or email keys, as on a first deployment
 *  - full:  a real Postgres plus stand-ins for Razorpay and Resend
 * Run `npm run test:e2e:build` first. See README, "Tests".
 */
const start = (port: number, dir: string, env: Record<string, string>, mock = false) => ({
  command: `npx next start ${dir} -p ${port}`, url: `http://localhost:${port}/robots.txt`, reuseExistingServer: true, timeout: 60_000,
  env: { ...env, ...(mock && { NODE_OPTIONS: `--import ${path.resolve("tests/support/mock-services.mjs")}` }) },
});

export default defineConfig({
  testDir: "tests/e2e", outputDir: "test-results", timeout: 45_000, expect: { timeout: 8_000 }, fullyParallel: true, workers: 4, reporter: "list",
  use: { trace: "off", locale: "en-IN", timezoneId: "Asia/Kolkata" },
  webServer: [start(3101, ".e2e/plain", plainEnv), ...(TEST_DB ? [start(3102, ".e2e/full", fullEnv, true)] : [])],
  projects: [
    { name: "desktop", testMatch: /(site|shop|a11y)\.spec\.ts/, use: { ...devices["Desktop Chrome"], baseURL: PLAIN } },
    // Sizes and touch are set per test: iPad portrait and landscape, phone, desktop.
    { name: "search", testMatch: /(search|navigation)\.spec\.ts/, use: { ...devices["Desktop Chrome"], baseURL: PLAIN } },
    { name: "mobile", testMatch: /mobile\.spec\.ts/, use: { ...devices["Pixel 7"], baseURL: PLAIN } },
    ...(TEST_DB ? [{ name: "backend", testMatch: /(orders|admin)\.spec\.ts/, use: { ...devices["Desktop Chrome"], baseURL: FULL } }] : []),
  ],
});
