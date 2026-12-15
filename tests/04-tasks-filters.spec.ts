import { test, expect } from '../fixtures/test';

test.describe('Tasks: filters', () => {
  test.beforeEach(async ({ todo }) => {
    await todo.seed([{ text: 'Active one' }, { text: 'Done one', done: true }, { text: 'Active two' }]);
    await todo.open();
  });

  test('each filter shows how many tasks it holds', async ({ todo }) => {
    await expect(todo.filterCount('All')).toHaveText('3');
    await expect(todo.filterCount('Active')).toHaveText('2');
    await expect(todo.filterCount('Completed')).toHaveText('1');
    await expect(todo.filter('All')).toHaveClass(/active/);
  });

  test('Active shows only tasks that are not done', async ({ todo }) => {
    await todo.filter('Active').click();
    await expect(todo.heading).toHaveText('Active tasks');
    await expect(todo.filter('Active')).toHaveClass(/active/);
    await expect(todo.texts).toHaveText(['Active one', 'Active two']);
  });

  test('Completed shows only tasks that are done', async ({ todo }) => {
    await todo.filter('Completed').click();
    await expect(todo.heading).toHaveText('Completed tasks');
    await expect(todo.texts).toHaveText(['Done one']);
  });

  test('completing a task in the Active view removes it from the view', async ({ todo }) => {
    await todo.filter('Active').click();
    // click(), not check(): the task leaves the view as soon as it is done.
    await todo.checkbox('Active one').click();
    await expect(todo.texts).toHaveText(['Active two']);
    await expect(todo.filterCount('Completed')).toHaveText('2');
  });

  test('toggle-all only changes the tasks in the current view', async ({ todo }) => {
    await todo.filter('Active').click();
    await todo.toggleAll.click();
    await expect(todo.emptyState).toHaveText('No active tasks.');
    await expect(todo.filterCount('Completed')).toHaveText('3');
  });

  test('a filter with no matches says so', async ({ todo }) => {
    await todo.filter('Completed').click();
    await todo.checkbox('Done one').click();
    await expect(todo.emptyState).toHaveText('No completed tasks.');
  });

  test('"Clear completed" appears only in the Completed view', async ({ todo }) => {
    await expect(todo.clearCompleted).toHaveCount(0);
    await todo.filter('Active').click();
    await expect(todo.clearCompleted).toHaveCount(0);
    await todo.filter('Completed').click();
    await expect(todo.clearCompleted).toBeVisible();
  });

  test('"Clear completed" removes done tasks and is then disabled', async ({ todo }) => {
    await todo.filter('Completed').click();
    await todo.clearCompleted.click();
    await expect(todo.emptyState).toHaveText('No completed tasks.');
    await expect(todo.clearCompleted).toBeDisabled();
    await expect(todo.filterCount('All')).toHaveText('2');
  });
});
