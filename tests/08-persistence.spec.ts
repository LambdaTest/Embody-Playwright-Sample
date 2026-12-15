import { test, expect } from '../fixtures/test';
import { TodoPage } from '../pages/todo-page';

// The app keeps its data in sessionStorage: it survives a reload, but not a new tab.
test.describe('Persistence', () => {
  test('tasks and their state survive a reload', async ({ page, todo }) => {
    await todo.open();
    await todo.addWithEnter('Keep me');
    await todo.addWithEnter('Finish me');
    await todo.checkbox('Finish me').check();
    await page.reload();
    await expect(todo.texts).toHaveText(['Keep me', 'Finish me']);
    await expect(todo.checkbox('Finish me')).toBeChecked();
    await expect(todo.stats).toContainText('1 remaining');
  });

  test('tasks are saved in sessionStorage in the expected shape', async ({ todo }) => {
    await todo.open();
    await todo.add('Stored task', '2030-01-02');
    await expect.poll(() => todo.stored()).toEqual([
      { id: expect.any(Number), text: 'Stored task', done: false, dueDate: '2030-01-02' },
    ]);
  });

  test('tasks put in storage before load are shown', async ({ todo }) => {
    await todo.seed([{ text: 'From storage', done: true }, { text: 'Also from storage' }]);
    await todo.open();
    await expect(todo.texts).toHaveText(['From storage', 'Also from storage']);
    await expect(todo.stats).toContainText('1 remaining');
  });

  test('a new tab starts with an empty list', async ({ context, todo }) => {
    await todo.open();
    await todo.addWithEnter('Only in the first tab');
    const second = new TodoPage(await context.newPage());
    await second.open();
    await expect(second.emptyState).toHaveText('No items yet — add one above.');
    await expect(todo.texts).toHaveText(['Only in the first tab']);
  });

  test('two separate browser contexts do not share data', async ({ browser, todo }, testInfo) => {
    await todo.open();
    await todo.addWithEnter('User A task');
    const other = await browser.newContext({ baseURL: testInfo.project.use.baseURL, locale: 'en-US' });
    const userB = new TodoPage(await other.newPage());
    await userB.open();
    await userB.addWithEnter('User B task');
    await expect(userB.texts).toHaveText(['User B task']);
    await expect(todo.texts).toHaveText(['User A task']);
    await other.close();
  });
});
