import { expect, type Locator, type Page } from '@playwright/test';

export const TODO_STORAGE_KEY = 'sample-todo-items';

export type Todo = { id: number; text: string; done: boolean; dueDate: string | null };
export type SeedTodo = { text: string; done?: boolean; dueDate?: string | null };

/** The Tasks view: add, complete, filter, edit, delete and undo. */
export class TodoPage {
  readonly brand: Locator;
  readonly stats: Locator;
  readonly heading: Locator;
  readonly newTask: Locator;
  readonly dueDate: Locator;
  readonly addButton: Locator;
  readonly items: Locator;
  readonly texts: Locator;
  readonly toggleAll: Locator;
  readonly toggleAllLabel: Locator;
  readonly toolbarCount: Locator;
  readonly emptyState: Locator;
  readonly clearCompleted: Locator;
  readonly undoToast: Locator;
  readonly undoButton: Locator;
  readonly editInput: Locator;
  readonly tasksNav: Locator;
  readonly formsNav: Locator;

  constructor(readonly page: Page) {
    this.brand = page.locator('.brand-name');
    this.stats = page.locator('.topbar-stats');
    this.heading = page.getByRole('heading', { level: 1 });
    this.newTask = page.getByPlaceholder('What needs to be done?');
    this.dueDate = page.getByLabel('Due date');
    this.addButton = page.getByRole('button', { name: 'Add', exact: true });
    this.items = page.locator('ul.todo-list > li');
    this.texts = page.locator('ul.todo-list .todo-text');
    this.toggleAll = page.getByLabel('Toggle all visible tasks');
    this.toggleAllLabel = page.locator('label.toggle-all span');
    this.toolbarCount = page.getByLabel('Completed of visible');
    this.emptyState = page.locator('p.status.empty');
    this.clearCompleted = page.getByRole('button', { name: 'Clear completed' });
    this.undoToast = page.locator('.undo-toast');
    this.undoButton = page.getByRole('button', { name: 'Undo' });
    this.editInput = page.getByLabel('Edit task');
    this.tasksNav = page.locator('.topbar-nav').getByRole('button', { name: 'Tasks', exact: true });
    this.formsNav = page.locator('.topbar-nav').getByRole('button', { name: 'Forms', exact: true });
  }

  /** Open the app (Tasks view) and wait until it has rendered. */
  async open(path = './') {
    const response = await this.page.goto(path);
    await expect(this.brand).toHaveText('Sample To-Do');
    return response;
  }

  /** Put tasks in sessionStorage before the app starts (survives reloads unless the app changes them). */
  async seed(todos: SeedTodo[]) {
    const items: Todo[] = todos.map((t, i) => ({
      id: 1_000 + i,
      text: t.text,
      done: t.done ?? false,
      dueDate: t.dueDate ?? null,
    }));
    await this.page.addInitScript(
      ({ key, value }) => {
        if (sessionStorage.getItem(key) === null) sessionStorage.setItem(key, value);
      },
      { key: TODO_STORAGE_KEY, value: JSON.stringify(items) },
    );
  }

  async add(text: string, dueDate?: string) {
    await this.newTask.fill(text);
    if (dueDate) await this.dueDate.fill(dueDate);
    await this.addButton.click();
  }

  async addWithEnter(text: string) {
    await this.newTask.fill(text);
    await this.newTask.press('Enter');
  }

  item(text: string): Locator {
    return this.items.filter({ has: this.page.locator('.todo-text').getByText(text, { exact: true }) });
  }

  checkbox(text: string): Locator {
    return this.page.getByRole('checkbox', { name: `Mark "${text}" complete`, exact: true });
  }

  deleteButton(text: string): Locator {
    return this.item(text).getByRole('button', { name: 'Delete' });
  }

  dueDatePill(text: string): Locator {
    return this.item(text).locator('.due-date');
  }

  filter(name: 'All' | 'Active' | 'Completed'): Locator {
    return this.page.locator('.filter-btn', { has: this.page.getByText(name, { exact: true }) });
  }

  filterCount(name: 'All' | 'Active' | 'Completed'): Locator {
    return this.filter(name).locator('.count');
  }

  async startEdit(text: string) {
    await this.item(text).locator('.todo-text').dblclick();
    await expect(this.editInput).toBeVisible();
  }

  /** The tasks the app has saved in sessionStorage. */
  async stored(): Promise<Todo[]> {
    return this.page.evaluate((key) => JSON.parse(sessionStorage.getItem(key) || '[]'), TODO_STORAGE_KEY);
  }
}
