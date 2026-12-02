// Browsertests für TM-Draw (siehe tests/README.md).
// Die App ist rein statisch; als Server reicht Pythons eingebauter Webserver.
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 30000,
  fullyParallel: true,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4320',
    locale: 'de-DE',
    timezoneId: 'Europe/Berlin',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } }, testIgnore: /ipad\.spec/ },
    // iPad: Touch-Ereignisse, iPad-Maße (Chromium; WebKit ist nicht installiert)
    { name: 'ipad', use: { ...devices['Desktop Chrome'], viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: false }, testMatch: /ipad\.spec/ },
  ],
  webServer: {
    command: 'python3 -m http.server 4320 --bind 127.0.0.1',
    url: 'http://127.0.0.1:4320/index.html',
    reuseExistingServer: !process.env.CI,
  },
});
