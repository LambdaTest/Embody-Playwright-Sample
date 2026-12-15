import { test, expect } from '../fixtures/test';

test.describe('Tasks: completing', () => {
  test.beforeEach(async ({ todo }) => {
    await todo.seed([{ text: 'Alpha' }, { text: 'Beta' }, { text: 'Gamma' }]);
    await todo.open();
  });

  test('checking a task marks it done and updates the counters', async ({ todo }) => {
    await todo.checkbox('Beta').check();
    await expect(todo.item('Beta')).toHaveClass(/done/);
    await expect(todo.checkbox('Beta')).toBeChecked();
    await expect(todo.stats).toContainText('2 remaining');
    await expect(todo.stats).toContainText('3 total');
    await expect(todo.filterCount('Active')).toHaveText('2');
    await expect(todo.filterCount('Completed')).toHaveText('1');
    await expect(todo.toolbarCount).toHaveText('1 / 3');
  });

  test('unchecking a task makes it active again', async ({ todo }) => {
    await todo.checkbox('Beta').check();
    await todo.checkbox('Beta').uncheck();
    await expect(todo.item('Beta')).not.toHaveClass(/done/);
    await expect(todo.stats).toContainText('3 remaining');
  });

  test('"Mark all as complete" completes every task', async ({ todo }) => {
    await expect(todo.toggleAllLabel).toHaveText('Mark all as complete');
    await todo.toggleAll.check();
    await expect(todo.stats).toContainText('0 remaining');
    await expect(todo.toggleAllLabel).toHaveText('Mark all as active');
    await expect(todo.toolbarCount).toHaveText('3 / 3');
    for (const t of ['Alpha', 'Beta', 'Gamma']) await expect(todo.checkbox(t)).toBeChecked();
  });

  test('"Mark all as active" un-completes every task', async ({ todo }) => {
    await todo.toggleAll.check();
    await todo.toggleAll.uncheck();
    await expect(todo.stats).toContainText('3 remaining');
    await expect(todo.toggleAllLabel).toHaveText('Mark all as complete');
  });

  test('the toggle-all box is half-checked when only some tasks are done', async ({ todo }) => {
    await expect(todo.toggleAll).toHaveJSProperty('indeterminate', false);
    await todo.checkbox('Alpha').check();
    await expect(todo.toggleAll).toHaveJSProperty('indeterminate', true);
    await expect(todo.toggleAll).not.toBeChecked();
    await todo.checkbox('Beta').check();
    await todo.checkbox('Gamma').check();
    await expect(todo.toggleAll).toHaveJSProperty('indeterminate', false);
    await expect(todo.toggleAll).toBeChecked();
  });

  test('the toolbar is hidden when there are no tasks', async ({ todo }) => {
    for (const t of ['Alpha', 'Beta', 'Gamma']) await todo.deleteButton(t).click();
    await expect(todo.toggleAll).toHaveCount(0);
    await expect(todo.toolbarCount).toHaveCount(0);
  });
});
