import { defineConfig } from "@playwright/test";
export default defineConfig({
  timeout: 60000,
  workers: 1,
  webServer: {
    command: "npm run demo -- --port 3219",
    url: "http://127.0.0.1:3219",
    reuseExistingServer: false,
  },
  use: {
    headless: true,
    baseURL: "http://127.0.0.1:3219",
    channel: "chrome",
    reducedMotion: "reduce",
  },
});
