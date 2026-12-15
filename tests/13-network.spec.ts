import { test, expect } from '../fixtures/test';

test.describe('Network', () => {
  test('every request goes to the site itself and succeeds', async ({ page, todo, baseURL }) => {
    const problems: string[] = [];
    const origins = new Set<string>();
    page.on('response', (r) => {
      const url = new URL(r.url());
      if (url.pathname.endsWith('favicon.ico')) return;
      origins.add(url.origin);
      if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`);
    });
    page.on('requestfailed', (r) => problems.push(`failed ${r.url()}: ${r.failure()?.errorText}`));
    await todo.open();
    await page.waitForLoadState('networkidle');
    expect(problems).toEqual([]);
    expect([...origins]).toEqual([new URL(baseURL!).origin]);
  });

  test('the app keeps working offline once loaded', async ({ context, todo }) => {
    await todo.open();
    await context.setOffline(true);
    await todo.addWithEnter('Added offline');
    await todo.checkbox('Added offline').check();
    await expect(todo.stats).toContainText('0 remaining');
    await context.setOffline(false);
  });

  test('a slow script still loads the app', async ({ page, todo }) => {
    await page.route('**/*.js', async (route) => {
      await new Promise((r) => setTimeout(r, 1_500));
      await route.continue();
    });
    await todo.open();
    await todo.addWithEnter('After a slow load');
    await expect(todo.texts).toHaveText(['After a slow load']);
  });

  test('a page changed on the way in is what the browser shows', async ({ page, todo, baseURL }) => {
    await page.route(baseURL!, async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replace('<title>Sample To-Do</title>', '<title>Changed by test</title>');
      await route.fulfill({ response, body });
    });
    await todo.open();
    await expect(page).toHaveTitle('Changed by test');
  });

  test.describe('with stylesheets blocked', () => {
    test.use({ allowConsoleErrors: true });
    test('the app still works without its CSS', async ({ page, todo }) => {
      await page.route('**/*.css', (route) => route.abort());
      await todo.open();
      await todo.addWithEnter('Unstyled task');
      await todo.checkbox('Unstyled task').check();
      await expect(todo.stats).toContainText('0 remaining');
    });
  });

  test.describe('API checks (no browser)', () => {
    test('the home page is served as HTML', async ({ request }) => {
      const response = await request.get('./');
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('text/html');
      expect(await response.text()).toContain('<div id="root">');
    });

    test('the script and stylesheet the page links to load', async ({ request, baseURL }) => {
      const html = await (await request.get('./')).text();
      const assets = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)].map((m) => m[1]);
      expect(assets.length).toBeGreaterThanOrEqual(2);
      for (const asset of assets) {
        const response = await request.get(new URL(asset, baseURL).toString());
        expect(response.ok(), asset).toBeTruthy();
      }
    });

    test('the /Forms address returns a copy of the app', async ({ request }) => {
      const response = await request.get('./Forms');
      expect([200, 404]).toContain(response.status());
      expect(await response.text()).toContain('<div id="root">');
    });
  });
});
