import { test, expect } from '../fixtures/test';

// Two views on one page: Tasks at the base URL and Forms at <base>/Forms, switched with the History API.
test.describe('Routing between Tasks and Forms', () => {
  test('the Forms button switches view and URL @mobile', async ({ page, todo }) => {
    await todo.open();
    await todo.formsNav.click();
    await expect(page).toHaveURL(/\/Forms$/);
    await expect(todo.heading).toHaveText('Saved forms');
    await expect(todo.formsNav).toHaveClass(/active/);
    await expect(todo.stats).toHaveCount(0);
  });

  test('the Tasks button switches back', async ({ page, todo }) => {
    await todo.open();
    await todo.formsNav.click();
    await todo.tasksNav.click();
    await expect(page).not.toHaveURL(/\/Forms$/);
    await expect(todo.heading).toHaveText('All tasks');
    await expect(todo.stats).toBeVisible();
  });

  test('browser Back and Forward move between the views', async ({ page, todo }) => {
    await todo.open();
    await todo.formsNav.click();
    await expect(todo.heading).toHaveText('Saved forms');
    await page.goBack();
    await expect(todo.heading).toHaveText('All tasks');
    await page.goForward();
    await expect(todo.heading).toHaveText('Saved forms');
  });

  test('opening the Forms URL directly shows the Forms view', async ({ todo }) => {
    // GitHub Pages answers /Forms with its 404 page, which is a copy of the app.
    const response = await todo.open('./Forms');
    expect([200, 404]).toContain(response?.status());
    await expect(todo.heading).toHaveText('Saved forms');
  });

  test('the Forms URL is not case-sensitive', async ({ todo }) => {
    await todo.open('./forms');
    await expect(todo.heading).toHaveText('Saved forms');
  });

  test('an unknown path falls back to the Tasks view', async ({ todo }) => {
    await todo.open('./no-such-page');
    await expect(todo.heading).toHaveText('All tasks');
  });

  test('tasks are kept while you visit Forms', async ({ todo }) => {
    await todo.open();
    await todo.addWithEnter('Still here');
    await todo.formsNav.click();
    await todo.tasksNav.click();
    await expect(todo.texts).toHaveText(['Still here']);
  });
});
