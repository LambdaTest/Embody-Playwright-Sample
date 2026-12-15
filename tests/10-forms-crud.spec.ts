import { test, expect } from '../fixtures/test';

const JANE = { name: 'Jane Doe', age: '30', city: 'Berlin', email: 'jane@example.com' };

test.describe('Forms: create, view, edit, delete', () => {
  test.beforeEach(async ({ forms }) => {
    await forms.open();
  });

  test('starts with no saved forms', async ({ forms }) => {
    await expect(forms.emptyState).toHaveText('No saved forms yet — create one with “+ New form”.');
    await expect(forms.savedCount).toHaveText('0');
  });

  test('saving a new form opens its detail view @mobile', async ({ forms }) => {
    await forms.create(JANE);
    await expect(forms.heading).toHaveText('Jane Doe');
    await expect(forms.detail('Name')).toHaveText('Jane Doe');
    await expect(forms.detail('Age')).toHaveText('30');
    await expect(forms.detail('City')).toHaveText('Berlin');
    await expect(forms.detail('Email')).toHaveText('jane@example.com');
    await expect(forms.detail('Saved')).not.toBeEmpty();
    await expect(forms.savedCount).toHaveText('1');
  });

  test('the list shows the name with city and age', async ({ forms }) => {
    await forms.create(JANE);
    await forms.back.click();
    await expect(forms.heading).toHaveText('Saved forms');
    await expect(forms.entryMeta('Jane Doe')).toHaveText('Berlin · 30 yrs');
  });

  test('the list leaves out city and age when they are empty', async ({ forms }) => {
    await forms.create({ name: 'City only', city: 'Pune' });
    await forms.back.click();
    await forms.create({ name: 'Name only' });
    await forms.back.click();
    await expect(forms.entryMeta('City only')).toHaveText('Pune');
    await expect(forms.entryMeta('Name only')).toHaveText('');
  });

  test('clicking a saved form opens its details', async ({ forms }) => {
    await forms.create(JANE);
    await forms.back.click();
    await forms.entry('Jane Doe').click();
    await expect(forms.heading).toHaveText('Jane Doe');
    await expect(forms.detail('City')).toHaveText('Berlin');
  });

  test('editing a form changes its details', async ({ forms }) => {
    await forms.create(JANE);
    await forms.edit.click();
    await expect(forms.heading).toHaveText('Edit form');
    await expect(forms.name).toHaveValue('Jane Doe');
    await expect(forms.city).toHaveValue('Berlin');
    await forms.fill({ name: 'Jane Smith', city: 'Munich' });
    await forms.saveChanges.click();
    await expect(forms.heading).toHaveText('Jane Smith');
    await expect(forms.detail('City')).toHaveText('Munich');
    await expect(forms.savedCount).toHaveText('1');
  });

  test('Cancel on the edit form keeps the old details', async ({ forms }) => {
    await forms.create(JANE);
    await forms.edit.click();
    await forms.fill({ city: 'Somewhere else' });
    await forms.cancel.click();
    await expect(forms.heading).toHaveText('Jane Doe');
    await expect(forms.detail('City')).toHaveText('Berlin');
  });

  test('Cancel on a new form saves nothing', async ({ forms }) => {
    await forms.newFormButton.click();
    await forms.fill({ name: 'Not saved' });
    await forms.cancel.click();
    await expect(forms.heading).toHaveText('Saved forms');
    await expect(forms.entries).toHaveCount(0);
  });

  test('Delete on the detail view removes the form', async ({ forms }) => {
    await forms.create(JANE);
    await forms.remove.click();
    await expect(forms.heading).toHaveText('Saved forms');
    await expect(forms.entries).toHaveCount(0);
    await expect(forms.savedCount).toHaveText('0');
  });

  test('the × button in the list removes a form', async ({ forms }) => {
    await forms.create(JANE);
    await forms.back.click();
    await forms.create({ name: 'John Roe' });
    await forms.back.click();
    await forms.listDeleteButton('Jane Doe').click();
    await expect(forms.entries).toHaveCount(1);
    await expect(forms.entry('John Roe')).toBeVisible();
  });

  test('saved forms survive a reload', async ({ page, forms }) => {
    await forms.create(JANE);
    await page.reload();
    await expect(forms.heading).toHaveText('Saved forms');
    await expect(forms.entry('Jane Doe')).toBeVisible();
  });
});
