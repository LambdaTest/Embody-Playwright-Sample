import { test, expect } from '../fixtures/test';

test.describe('Keyboard and accessibility', () => {
  test('a task can be added with the keyboard alone', async ({ page, todo }) => {
    await todo.open();
    await page.keyboard.type('Typed task');
    await page.keyboard.press('Enter');
    await expect(todo.texts).toHaveText(['Typed task']);
  });

  test('Space on a focused checkbox completes the task', async ({ page, todo }) => {
    await todo.seed([{ text: 'Space me' }]);
    await todo.open();
    await todo.checkbox('Space me').focus();
    await page.keyboard.press('Space');
    await expect(todo.checkbox('Space me')).toBeChecked();
  });

  test('Tab moves from the task box to the due date box', async ({ page, todo }) => {
    await todo.open();
    await page.keyboard.press('Tab');
    await expect(todo.dueDate).toBeFocused();
  });

  test('every button has an accessible name', async ({ page, todo }) => {
    await todo.seed([{ text: 'One' }, { text: 'Two', done: true }]);
    await todo.open();
    const buttons = page.getByRole('button');
    const count = await buttons.count();
    expect(count).toBeGreaterThan(5);
    for (let i = 0; i < count; i++) await expect(buttons.nth(i)).toHaveAccessibleName(/\S/);
  });

  test('task checkboxes and delete buttons have clear names', async ({ todo }) => {
    await todo.seed([{ text: 'Named task' }]);
    await todo.open();
    await expect(todo.checkbox('Named task')).toHaveAccessibleName('Mark "Named task" complete');
    await expect(todo.deleteButton('Named task')).toHaveAccessibleName('Delete');
    await expect(todo.item('Named task').locator('.todo-text')).toHaveAttribute('title', 'Double-click to edit');
  });

  test('a populated list matches its accessibility snapshot', async ({ page, todo }) => {
    await todo.seed([{ text: 'Write report' }, { text: 'Send report', done: true }]);
    await todo.open();
    await expect(page.locator('.card')).toMatchAriaSnapshot(`
      - heading "All tasks" [level=1]
      - checkbox "Toggle all visible tasks" [checked=mixed]
      - list:
        - listitem:
          - checkbox "Mark \\"Write report\\" complete"
          - text: Write report
          - button "Delete"
        - listitem:
          - checkbox "Mark \\"Send report\\" complete" [checked]
          - text: Send report
          - button "Delete"
    `);
  });

  test('form errors are announced as alerts', async ({ forms }) => {
    await forms.open();
    await forms.newFormButton.click();
    await forms.saveForm.click();
    await expect(forms.error).toHaveAttribute('role', 'alert');
  });
});
