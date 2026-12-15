import { test, expect } from '../fixtures/test';

test.describe('Emulation', () => {
  test.describe('on a desktop screen', () => {
    test.skip(({ isMobile }) => isMobile, 'Runs in the desktop project only');
    test('the page fits the screen width', async ({ page, todo }) => {
      await todo.open();
      expect(await page.evaluate(() => window.innerWidth)).toBe(page.viewportSize()!.width);
    });
  });

  test.describe('on a phone', () => {
    test.skip(({ isMobile }) => !isMobile, 'Runs in the phone project only');

    test('tasks can be added with the keyboard and completed with a tap @mobile', async ({ page, todo }) => {
      await todo.open();
      await todo.newTask.tap();
      await todo.newTask.fill('Tapped task');
      await todo.newTask.press('Enter');
      await todo.checkbox('Tapped task').tap();
      await expect(todo.checkbox('Tapped task')).toBeChecked();
      expect(await page.evaluate(() => navigator.maxTouchPoints)).toBeGreaterThan(0);
    });

    // Known app issues on phones. These are expected to fail (test.fail) while the issue
    // exists; when the app is fixed they will report a failure, so remove test.fail then.
    test('known app issue: the page is wider than a phone screen @mobile', async ({ page, todo }) => {
      test.fail(true, 'The layout is wider than the phone (565 px on a 412 px Pixel 7), so the page zooms out.');
      await todo.open();
      expect(await page.evaluate(() => window.innerWidth)).toBe(page.viewportSize()!.width);
    });

    test('known app issue: the Add button cannot be tapped on a phone @mobile', async ({ todo }) => {
      test.fail(true, 'On the zoomed-out phone layout the date box sits over the Add button.');
      await todo.open();
      await todo.newTask.fill('Tap Add');
      await todo.addButton.tap({ timeout: 5_000 });
      await expect(todo.item('Tap Add')).toBeVisible();
    });
  });

  test.describe('in dark mode', () => {
    test.use({ colorScheme: 'dark' });
    test('the page sees dark mode and still works', async ({ page, todo }) => {
      await todo.open();
      expect(await page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches)).toBe(true);
      await todo.addWithEnter('Dark task');
      await expect(todo.texts).toHaveText(['Dark task']);
    });
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('the page sees the reduced-motion setting', async ({ page, todo }) => {
      await todo.open();
      expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
    });
  });

  test.describe('in another time zone', () => {
    test.use({ timezoneId: 'Pacific/Auckland' });
    test('the page reports the emulated time zone', async ({ page, todo }) => {
      await todo.open();
      expect(await page.evaluate(() => Intl.DateTimeFormat().resolvedOptions().timeZone)).toBe('Pacific/Auckland');
    });
  });

  test.describe('with JavaScript turned off', () => {
    test.use({ javaScriptEnabled: false });
    test('the app does not render', async ({ page }) => {
      await page.goto('./');
      await expect(page.locator('#root')).toBeEmpty();
      await expect(page.locator('.brand-name')).toHaveCount(0);
    });
  });
});
