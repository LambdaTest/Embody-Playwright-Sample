import { test, expect } from '../fixtures/test';

test.describe('Forms: validation', () => {
  test.beforeEach(async ({ forms }) => {
    await forms.open();
    await forms.newFormButton.click();
  });

  test('a name is required', async ({ forms }) => {
    await forms.saveForm.click();
    await expect(forms.error).toHaveText('Name is required.');
    await expect(forms.heading).toHaveText('New form');
  });

  test('a name of only spaces counts as empty', async ({ forms }) => {
    await forms.fill({ name: '    ' });
    await forms.saveForm.click();
    await expect(forms.error).toHaveText('Name is required.');
  });

  test('a negative age is rejected', async ({ forms }) => {
    await forms.fill({ name: 'Jane', age: '-5' });
    await forms.saveForm.click();
    await expect(forms.error).toHaveText('Enter a valid age.');
  });

  test('an email without a dot in the domain is rejected by the app', async ({ forms }) => {
    // The browser accepts "jane@example"; the app's own rule does not.
    await forms.fill({ name: 'Jane', email: 'jane@example' });
    await forms.saveForm.click();
    await expect(forms.error).toHaveText('Enter a valid email address.');
  });

  test('an email without "@" is blocked by the browser before the app sees it', async ({ forms }) => {
    await forms.fill({ name: 'Jane', email: 'not-an-email' });
    await forms.saveForm.click();
    await expect(forms.heading).toHaveText('New form');
    await expect(forms.error).toHaveCount(0);
    const validity = await forms.email.evaluate((el: HTMLInputElement) => ({
      valid: el.validity.valid,
      message: el.validationMessage,
    }));
    expect(validity.valid).toBe(false);
    expect(validity.message).not.toBe('');
  });

  test('the age box only takes numbers', async ({ forms }) => {
    await expect(forms.age).toHaveAttribute('type', 'number');
    await expect(forms.email).toHaveAttribute('type', 'email');
  });

  test('fixing the error lets the form save', async ({ forms }) => {
    await forms.saveForm.click();
    await expect(forms.error).toBeVisible();
    await forms.fill({ name: 'Fixed' });
    await forms.saveForm.click();
    await expect(forms.heading).toHaveText('Fixed');
  });

  test('values are trimmed and empty fields show a dash', async ({ forms }) => {
    await forms.fill({ name: '  Jane  ', city: '  Pune  ' });
    await forms.saveForm.click();
    await expect(forms.detail('Name')).toHaveText('Jane');
    await expect(forms.detail('City')).toHaveText('Pune');
    await expect(forms.detail('Age')).toHaveText('—');
    await expect(forms.detail('Email')).toHaveText('—');
  });
});
