import { test, expect } from '../fixtures/test';

const isPng = (buffer: Buffer) => buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));

test.describe('Screenshots', () => {
  test('a full-page screenshot can be taken @mobile', async ({ page, todo }, testInfo) => {
    await todo.seed([{ text: 'In the picture' }, { text: 'Also here', done: true }]);
    await todo.open();
    const shot = await page.screenshot({ fullPage: true });
    expect(isPng(shot)).toBe(true);
    await testInfo.attach('full-page', { body: shot, contentType: 'image/png' });
  });

  test('a screenshot of one element can be taken', async ({ page, todo }, testInfo) => {
    await todo.open();
    const shot = await page.locator('.card').screenshot();
    expect(isPng(shot)).toBe(true);
    await testInfo.attach('card', { body: shot, contentType: 'image/png' });
  });

  // Pixel comparison against saved baselines. Off by default because baselines
  // depend on the browser, fonts and OS. Turn on with VISUAL=1; create or refresh
  // the baselines with VISUAL=1 npx playwright test --update-snapshots.
  test.describe('visual comparison', () => {
    test.skip(!process.env.VISUAL, 'Set VISUAL=1 to compare against baselines');
    test('the empty Tasks view looks the same as the baseline', async ({ page, todo }) => {
      await todo.open();
      await expect(page).toHaveScreenshot('tasks-empty.png', { maxDiffPixelRatio: 0.02 });
    });

    test('a list with tasks looks the same as the baseline', async ({ page, todo }) => {
      await todo.seed([{ text: 'Write report', dueDate: '2030-03-09' }, { text: 'Send report', done: true }]);
      await todo.open();
      await expect(page.locator('.card')).toHaveScreenshot('tasks-list.png', { maxDiffPixelRatio: 0.02 });
    });
  });
});
