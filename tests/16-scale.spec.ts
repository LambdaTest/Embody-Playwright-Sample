import { test, expect } from '../fixtures/test';

test.describe('Many tasks', () => {
  test('100 tasks can be added, completed and cleared', async ({ todo }) => {
    test.setTimeout(90_000);
    await todo.open();
    for (let i = 1; i <= 100; i++) await todo.addWithEnter(`Task ${i}`);
    await expect(todo.stats).toContainText('100 total');
    await expect(todo.items).toHaveCount(100);
    await todo.toggleAll.check();
    await expect(todo.stats).toContainText('0 remaining');
    await todo.filter('Completed').click();
    await todo.clearCompleted.click();
    await expect(todo.filterCount('All')).toHaveText('0');
  });

  test('1,000 saved tasks load and filter', async ({ todo }) => {
    await todo.seed(Array.from({ length: 1_000 }, (_, i) => ({ text: `Saved ${i + 1}`, done: i % 4 === 0 })));
    await todo.open();
    await expect(todo.items).toHaveCount(1_000);
    await expect(todo.filterCount('Completed')).toHaveText('250');
    await todo.filter('Active').click();
    await expect(todo.items).toHaveCount(750);
    await expect(todo.item('Saved 1000')).toBeVisible();
  });
});
