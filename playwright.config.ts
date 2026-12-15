import { defineConfig, devices } from '@playwright/test';

// The app under test. Override with BASE_URL (keep the trailing slash).
const BASE_URL = process.env.BASE_URL || 'https://lambdatest.github.io/Embody-TestApp-Todo/';
// Where reports go. run.sh sets a dated folder; plain `npx playwright test` uses results/latest.
const OUT = process.env.RESULTS_DIR || 'results/latest';
// A remote browser: TestMu Embody (EMBODY=1) or any CDP endpoint (CDP_ENDPOINT).
const REMOTE = process.env.EMBODY === '1' || !!process.env.CDP_ENDPOINT;

// Playwright's debug logs print request headers, which carry the access key when
// connecting to TestMu Embody. Clear DEBUG before the workers start.
if (process.env.EMBODY === '1') delete process.env.DEBUG;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  // Each worker holds one remote browser. Over a remote browser default to 1, so a
  // plan with one parallel session works; raise WORKERS within your plan's limit.
  workers: process.env.WORKERS ? Number(process.env.WORKERS) : REMOTE ? 1 : undefined,
  retries: process.env.RETRIES ? Number(process.env.RETRIES) : 0,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  outputDir: `${OUT}/artifacts`,
  reporter: [
    ['list'],
    ['html', { outputFolder: `${OUT}/html`, open: 'never' }],
    ['json', { outputFile: `${OUT}/report.json` }],
  ],
  use: {
    baseURL: BASE_URL.endsWith('/') ? BASE_URL : `${BASE_URL}/`,
    locale: 'en-US',
    // Playwright stores the raw connect call, URL included, in traces; a CDP URL can hold a token.
    trace: process.env.CDP_ENDPOINT ? 'off' : 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: process.env.VIDEO ? 'retain-on-failure' : 'off',
    // Optional local browser binary, e.g. an installed Chrome. Ignored for remote browsers.
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    // Phone emulation runs only the tests tagged @mobile.
    { name: 'mobile-chromium', use: { ...devices['Pixel 7'] }, grep: /@mobile/ },
  ],
});
