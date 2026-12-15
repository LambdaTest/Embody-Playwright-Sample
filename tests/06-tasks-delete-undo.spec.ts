import { test, expect } from '../fixtures/test';

// The app keeps an Undo toast for 5 seconds. These tests drive time with Playwright's clock.
test.describe('Tasks: delete and undo', () => {
  test.beforeEach(async ({ page, todo }) => {
    await page.clock.install();
    await todo.seed([{ text: 'Alpha' }, { text: 'Beta' }, { text: 'Gamma' }]);
    await todo.open();
  });

  test('deleting a task removes it and shows an Undo message', async ({ todo }) => {
    await todo.deleteButton('Beta').click();
    await expect(todo.texts).toHaveText(['Alpha', 'Gamma']);
    await expect(todo.undoToast).toContainText('Deleted “Beta”');
    await expect(todo.undoButton).toBeVisible();
    await expect(todo.stats).toContainText('2 total');
  });

  test('Undo puts the task back in the same place', async ({ todo }) => {
    await todo.deleteButton('Beta').click();
    await todo.undoButton.click();
    await expect(todo.texts).toHaveText(['Alpha', 'Beta', 'Gamma']);
    await expect(todo.undoToast).toHaveCount(0);
  });

  test('the Undo message stays for 5 seconds, then goes', async ({ page, todo }) => {
    await todo.deleteButton('Alpha').click();
    await page.clock.fastForward(4_000);
    await expect(todo.undoToast).toBeVisible();
    await page.clock.fastForward(1_500);
    await expect(todo.undoToast).toHaveCount(0);
    await expect(todo.texts).toHaveText(['Beta', 'Gamma']);
  });

  test('a second delete replaces the Undo message', async ({ todo }) => {
    await todo.deleteButton('Alpha').click();
    await todo.deleteButton('Gamma').click();
    await expect(todo.undoToast).toContainText('Deleted “Gamma”');
    await todo.undoButton.click();
    await expect(todo.texts).toHaveText(['Beta', 'Gamma']);
  });

  test('the Undo message is announced politely to screen readers', async ({ todo }) => {
    await todo.deleteButton('Alpha').click();
    await expect(todo.undoToast).toHaveAttribute('role', 'status');
    await expect(todo.undoToast).toHaveAttribute('aria-live', 'polite');
  });

  test('deleting the last task shows the empty state', async ({ todo }) => {
    for (const t of ['Alpha', 'Beta', 'Gamma']) await todo.deleteButton(t).click();
    await expect(todo.emptyState).toHaveText('No items yet — add one above.');
  });
});
