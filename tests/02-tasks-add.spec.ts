import { test, expect } from '../fixtures/test';

test.describe('Tasks: adding', () => {
  test.beforeEach(async ({ todo }) => {
    await todo.open();
  });

  test('adds a task with the Add button and clears the box', async ({ todo }) => {
    await todo.add('Buy milk');
    await expect(todo.item('Buy milk')).toBeVisible();
    await expect(todo.newTask).toHaveValue('');
    await expect(todo.stats).toContainText('1 remaining');
    await expect(todo.stats).toContainText('1 total');
    await expect(todo.filterCount('All')).toHaveText('1');
  });

  test('adds a task with the Enter key', async ({ todo }) => {
    await todo.addWithEnter('Call the bank');
    await expect(todo.item('Call the bank')).toBeVisible();
  });

  test('trims spaces around the text', async ({ todo }) => {
    await todo.addWithEnter('   Walk the dog   ');
    await expect(todo.texts).toHaveText(['Walk the dog']);
  });

  test('ignores an empty or spaces-only task', async ({ todo }) => {
    await todo.addWithEnter('');
    await todo.addWithEnter('     ');
    await todo.addButton.click();
    await expect(todo.items).toHaveCount(0);
    await expect(todo.emptyState).toBeVisible();
  });

  test('keeps tasks in the order they were added', async ({ todo }) => {
    for (const t of ['First', 'Second', 'Third']) await todo.addWithEnter(t);
    await expect(todo.texts).toHaveText(['First', 'Second', 'Third']);
  });

  test('shows markup as plain text, not HTML', async ({ page, todo }) => {
    const text = '<b>bold</b> & <img src=x onerror=alert(1)>';
    await todo.addWithEnter(text);
    await expect(todo.texts).toHaveText([text]);
    await expect(page.locator('ul.todo-list b, ul.todo-list img')).toHaveCount(0);
  });

  test('handles accents, other scripts and emoji', async ({ todo }) => {
    const text = 'Café ☕ 日本語 नमस्ते 🚀';
    await todo.addWithEnter(text);
    await expect(todo.texts).toHaveText([text]);
  });

  test('handles a very long task', async ({ todo }) => {
    const text = 'Long task '.repeat(30).trim();
    await todo.addWithEnter(text);
    await expect(todo.texts).toHaveText([text]);
  });

  test('adds a task with a due date and shows it as a date pill', async ({ todo }) => {
    await todo.add('Pay rent', '2030-03-09');
    await expect(todo.dueDatePill('Pay rent')).toHaveText('Mar 9');
    await expect(todo.dueDate).toHaveValue('');
  });

  test('a task without a due date has no date pill', async ({ todo }) => {
    await todo.add('No date');
    await expect(todo.dueDatePill('No date')).toHaveCount(0);
  });
});
