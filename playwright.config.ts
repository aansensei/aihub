import { defineConfig, devices } from "@playwright/test";

const port = process.env.AIHUB_TEST_PORT ?? "3000";
const baseURL = "http://127.0.0.1:" + port;
export default defineConfig({
  testDir: "e2e",
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL,
    trace: "off",
    screenshot: "off",
  },
  webServer: {
    command: "npm run start -- -p " + port,
    url: baseURL,
    reuseExistingServer: true,
    timeout: 120000,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 393, height: 852 } } },
  ],
});
