import { test, expect } from '../fixtures/test';

test.describe('Smoke @smoke', () => {
  test('home page loads with title, brand and an empty list @mobile', async ({ page, todo }) => {
    await todo.open();
    await expect(page).toHaveTitle('Sample To-Do');
    await expect(todo.brand).toHaveText('Sample To-Do');
    await expect(todo.heading).toHaveText('All tasks');
    await expect(todo.emptyState).toHaveText('No items yet — add one above.');
    await expect(todo.stats).toContainText('0 remaining');
    await expect(todo.stats).toContainText('0 total');
  });

  test('the new-task box has focus on load', async ({ todo }) => {
    await todo.open();
    await expect(todo.newTask).toBeFocused();
  });

  test('the main card matches its accessibility snapshot', async ({ page, todo }) => {
    await todo.open();
    await expect(page.locator('.card')).toMatchAriaSnapshot(`
      - heading "All tasks" [level=1]
      - textbox "What needs to be done?"
      - button "Add"
      - paragraph: No items yet — add one above.
    `);
  });

  test('a task can be added and completed end to end @mobile', async ({ todo }) => {
    await todo.open();
    await todo.addWithEnter('Smoke task');
    await expect(todo.item('Smoke task')).toBeVisible();
    await todo.checkbox('Smoke task').check();
    await expect(todo.item('Smoke task')).toHaveClass(/done/);
    await expect(todo.stats).toContainText('0 remaining');
  });
});
