const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './',
  timeout: 30000,
  expect: { timeout: 8000 },
  retries: 0,
  use: {
    baseURL: 'http://localhost:8642',
    viewport: { width: 375, height: 812 },
    actionTimeout: 8000,
    headless: true,
  },
  reporter: [['list']],
});
