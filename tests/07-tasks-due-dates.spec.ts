import { test, expect } from '../fixtures/test';

// "Today" is pinned to 15 Jun 2026 with Playwright's clock, so overdue checks don't depend on the real date.
const TODAY = new Date('2026-06-15T10:00:00');

test.describe('Tasks: due dates', () => {
  test.beforeEach(async ({ page, todo }) => {
    await page.clock.install({ time: TODAY });
    await todo.seed([
      { text: 'Late', dueDate: '2026-06-10' },
      { text: 'Due today', dueDate: '2026-06-15' },
      { text: 'Later', dueDate: '2026-06-20' },
      { text: 'Late but done', dueDate: '2026-06-01', done: true },
    ]);
  });

  test('a past due date is marked overdue', async ({ todo }) => {
    await todo.open();
    await expect(todo.dueDatePill('Late')).toHaveClass(/overdue/);
  });

  test('today and future dates are not overdue', async ({ todo }) => {
    await todo.open();
    await expect(todo.dueDatePill('Due today')).not.toHaveClass(/overdue/);
    await expect(todo.dueDatePill('Later')).not.toHaveClass(/overdue/);
  });

  test('a completed task is never overdue', async ({ todo }) => {
    await todo.open();
    await expect(todo.dueDatePill('Late but done')).not.toHaveClass(/overdue/);
    await todo.checkbox('Late').check();
    await expect(todo.dueDatePill('Late')).not.toHaveClass(/overdue/);
  });

  test('dates use the US format in en-US', async ({ todo }) => {
    await todo.open();
    await expect(todo.dueDatePill('Late')).toHaveText('Jun 10');
  });

  test.describe('in en-GB', () => {
    test.use({ locale: 'en-GB' });
    test('dates use the UK format', async ({ todo }) => {
      await todo.open();
      await expect(todo.dueDatePill('Late')).toHaveText('10 Jun');
    });
  });
});
