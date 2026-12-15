import { test as base, expect } from '@playwright/test';
import { TodoPage } from '../pages/todo-page';
import { FormsPage } from '../pages/forms-page';
import { connectRemoteBrowser, remoteBrowserMode } from './remote-browser';

type TestFixtures = {
  todo: TodoPage;
  forms: FormsPage;
  /** Set to true in a test (test.use) that expects browser console errors. */
  allowConsoleErrors: boolean;
  _consoleGuard: void;
};

// Remote browser: TestMu Embody (EMBODY=1) or any CDP endpoint (CDP_ENDPOINT).
// Each worker connects once; every test still gets a fresh browser context.
const remoteBrowser = remoteBrowserMode()
  ? {
      browser: [
        async ({ playwright }, use) => {
          const browser = await connectRemoteBrowser(playwright);
          await use(browser);
          await browser.close().catch(() => {}); // ends the remote session and its billing
        },
        { scope: 'worker', timeout: 180_000 },
      ],
    }
  : {};

export const test = base.extend<TestFixtures>({
  ...(remoteBrowser as any),

  allowConsoleErrors: [false, { option: true }],

  // Fails a test if the page throws or logs a console error. Ignores the favicon
  // and the 404 status GitHub Pages returns for app routes like /Forms.
  _consoleGuard: [
    async ({ page, allowConsoleErrors }, use) => {
      const errors: string[] = [];
      const spa404 = new Set<string>();
      page.on('response', (r) => {
        if (r.request().resourceType() === 'document' && r.status() === 404) spa404.add(r.url());
      });
      page.on('pageerror', (e) => errors.push(`page error: ${e.message}`));
      page.on('console', (m) => {
        if (m.type() !== 'error') return;
        const url = m.location()?.url ?? '';
        if (/favicon/i.test(url + m.text()) || spa404.has(url)) return;
        errors.push(`console error: ${m.text()}`);
      });
      await use();
      if (!allowConsoleErrors) expect(errors, 'browser console errors').toEqual([]);
    },
    { auto: true },
  ],

  todo: async ({ page }, use) => use(new TodoPage(page)),
  forms: async ({ page }, use) => use(new FormsPage(page)),
});

export { expect };
