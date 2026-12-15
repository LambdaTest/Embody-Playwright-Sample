import { expect, type Locator, type Page } from '@playwright/test';

export const FORMS_STORAGE_KEY = 'sample-form-entries';

export type FormData = { name?: string; age?: string; city?: string; email?: string };

/** The Forms view: a list of saved forms, a new/edit form and a detail view. */
export class FormsPage {
  readonly heading: Locator;
  readonly savedFormsButton: Locator;
  readonly savedCount: Locator;
  readonly newFormButton: Locator;
  readonly name: Locator;
  readonly age: Locator;
  readonly city: Locator;
  readonly email: Locator;
  readonly saveForm: Locator;
  readonly saveChanges: Locator;
  readonly cancel: Locator;
  readonly edit: Locator;
  readonly remove: Locator;
  readonly back: Locator;
  readonly error: Locator;
  readonly entries: Locator;
  readonly emptyState: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1 });
    this.savedFormsButton = page.locator('.filter-btn', { has: page.getByText('Saved forms', { exact: true }) });
    this.savedCount = this.savedFormsButton.locator('.count');
    this.newFormButton = page.getByRole('button', { name: '+ New form' });
    this.name = page.getByLabel('Name', { exact: true });
    this.age = page.getByLabel('Age', { exact: true });
    this.city = page.getByLabel('City', { exact: true });
    this.email = page.getByLabel('Email', { exact: true });
    this.saveForm = page.getByRole('button', { name: 'Save form' });
    this.saveChanges = page.getByRole('button', { name: 'Save changes' });
    this.cancel = page.getByRole('button', { name: 'Cancel' });
    this.edit = page.getByRole('button', { name: 'Edit', exact: true });
    this.remove = page.locator('.form-actions').getByRole('button', { name: 'Delete', exact: true });
    this.back = page.getByRole('button', { name: 'Back', exact: true });
    this.error = page.getByRole('alert');
    this.entries = page.locator('.entry-summary');
    this.emptyState = page.locator('p.status.empty');
  }

  /** Open the app and switch to the Forms view with the top-bar button. */
  async open() {
    await this.page.goto('./');
    await this.page.locator('.topbar-nav').getByRole('button', { name: 'Forms', exact: true }).click();
    await expect(this.heading).toHaveText('Saved forms');
  }

  async fill(data: FormData) {
    if (data.name !== undefined) await this.name.fill(data.name);
    if (data.age !== undefined) await this.age.fill(data.age);
    if (data.city !== undefined) await this.city.fill(data.city);
    if (data.email !== undefined) await this.email.fill(data.email);
  }

  /** New form, fill it in and save. Lands on the detail view. */
  async create(data: FormData) {
    await this.newFormButton.click();
    await expect(this.heading).toHaveText('New form');
    await this.fill(data);
    await this.saveForm.click();
  }

  /** The value shown for a field on the detail view. */
  detail(label: 'Name' | 'Age' | 'City' | 'Email' | 'Saved'): Locator {
    return this.page
      .locator('.entry-detail .detail-row', { has: this.page.locator('dt').getByText(label, { exact: true }) })
      .locator('dd');
  }

  entry(name: string): Locator {
    return this.entries.filter({ has: this.page.locator('.entry-name').getByText(name, { exact: true }) });
  }

  entryMeta(name: string): Locator {
    return this.entry(name).locator('.entry-meta');
  }

  listDeleteButton(name: string): Locator {
    return this.page.getByRole('button', { name: `Delete ${name}`, exact: true });
  }
}
