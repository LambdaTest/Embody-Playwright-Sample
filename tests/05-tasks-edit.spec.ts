import { test, expect } from '../fixtures/test';

test.describe('Tasks: editing', () => {
  test.beforeEach(async ({ todo }) => {
    await todo.seed([{ text: 'Old text' }, { text: 'Other task' }]);
    await todo.open();
  });

  test('double-clicking a task opens an editor with the text selected', async ({ todo }) => {
    await todo.startEdit('Old text');
    await expect(todo.editInput).toBeFocused();
    await expect(todo.editInput).toHaveValue('Old text');
    const selection = await todo.editInput.evaluate((el: HTMLInputElement) => [el.selectionStart, el.selectionEnd]);
    expect(selection).toEqual([0, 'Old text'.length]);
  });

  test('Enter saves the new text', async ({ todo }) => {
    await todo.startEdit('Old text');
    await todo.editInput.fill('New text');
    await todo.editInput.press('Enter');
    await expect(todo.texts).toHaveText(['New text', 'Other task']);
  });

  test('Escape cancels the edit', async ({ todo }) => {
    await todo.startEdit('Old text');
    await todo.editInput.fill('Throw this away');
    await todo.editInput.press('Escape');
    await expect(todo.editInput).toHaveCount(0);
    await expect(todo.texts).toHaveText(['Old text', 'Other task']);
  });

  test('clicking elsewhere saves the edit', async ({ todo }) => {
    await todo.startEdit('Old text');
    await todo.editInput.fill('Saved on blur');
    await todo.heading.click();
    await expect(todo.texts).toHaveText(['Saved on blur', 'Other task']);
  });

  test('clearing the text keeps the original task', async ({ todo }) => {
    await todo.startEdit('Old text');
    await todo.editInput.fill('   ');
    await todo.editInput.press('Enter');
    await expect(todo.texts).toHaveText(['Old text', 'Other task']);
  });

  test('the edit is trimmed and survives a reload', async ({ page, todo }) => {
    await todo.startEdit('Old text');
    await todo.editInput.fill('  Edited  ');
    await todo.editInput.press('Enter');
    await page.reload();
    await expect(todo.texts).toHaveText(['Edited', 'Other task']);
  });
});
