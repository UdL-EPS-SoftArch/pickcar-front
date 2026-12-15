import { When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { BASE_URL } from '../support/config';
import type { Page } from 'playwright';

type SettingsWorld = { page: Page; apiUser?: { email: string } };

// "there is a new API user" (api-client.steps.ts) creates a user with a unique email,
// because these scenarios change passwords and the backend keeps users while it runs
When(/^I log in as the API user with password "([^"]*)"$/, async function (this: SettingsWorld, password: string) {
  if (!this.apiUser) throw new Error('Create the API user first');
  await this.page.goto(`${BASE_URL}/login`);
  await this.page.fill('#email', this.apiUser.email);
  await this.page.fill('#password', password);
  await this.page.click('button[type="submit"]');
  // Wait for the outcome: leaving the login page (cookie set) or the error message
  await Promise.race([
    this.page.waitForURL((url: URL) => url.pathname !== '/login'),
    // Only the form's error: Next.js also renders a role="alert" route announcer on every page
    this.page.locator('form [role="alert"]').waitFor(),
  ]);
});

When(/^I save the profile with full name "([^"]*)" and phone "([^"]*)"$/, async function (this: SettingsWorld, fullName: string, phone: string) {
  const form = this.page.getByRole('form', { name: 'Profile' });
  await form.getByLabel('Full name').fill(fullName);
  await form.getByLabel('Phone').fill(phone);
  await form.getByRole('button', { name: 'Save profile' }).click();
});

Then(/^the profile shows full name "([^"]*)" and phone "([^"]*)"$/, async function (this: SettingsWorld, fullName: string, phone: string) {
  const form = this.page.getByRole('form', { name: 'Profile' });
  await expect(form.getByLabel('Full name')).toHaveValue(fullName);
  await expect(form.getByLabel('Phone')).toHaveValue(phone);
});

When(
  /^I change the password from "([^"]*)" to "([^"]*)" confirmed as "([^"]*)"$/,
  async function (this: SettingsWorld, current: string, next: string, confirm: string) {
    const form = this.page.getByRole('form', { name: 'Password' });
    await form.getByLabel('Current password').fill(current);
    await form.getByLabel('New password', { exact: true }).fill(next);
    await form.getByLabel('Confirm new password').fill(confirm);
    await form.getByRole('button', { name: 'Change password' }).click();
  },
);

Then(/^I see the message "([^"]*)"$/, async function (this: SettingsWorld, text: string) {
  await expect(this.page.getByTestId('form-success')).toHaveText(text);
});
