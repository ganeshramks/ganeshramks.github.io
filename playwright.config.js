// @ts-check
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests/specs',
  fullyParallel: false,
  use: {
    baseURL: 'http://localhost:4000',
    viewport: { width: 1280, height: 800 },
    headless: true,
    // Slow interactions down so recorded videos are paced for human review.
    launchOptions: { slowMo: 800 },
    video: { mode: 'on', size: { width: 1280, height: 800 } },
  },
  webServer: {
    command: 'python3 -m http.server 4000',
    url: 'http://localhost:4000',
    reuseExistingServer: true,
  },
});
