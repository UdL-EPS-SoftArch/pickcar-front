import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { Page } from 'playwright';

const BASE_URL = 'http://localhost:3000';

type RegisterWorld = { page: Page; newEmail?: string };

async function fillRegistration(
  page: Page,
  values: { email: string; password: string; confirmPassword?: string; fullName?: string },
) {
  await page.getByLabel('Email', { exact: true }).fill(values.email);
  await page.getByLabel('Password', { exact: true }).fill(values.password);
  await page.getByLabel('Confirm password', { exact: true }).fill(values.confirmPassword ?? values.password);
  if (values.fullName !== undefined) {
    await page.getByLabel('Full name', { exact: true }).fill(values.fullName);
  }
  await page.getByRole('button', { name: 'Create account' }).click();
}

Given('I open the registration page', async function (this: RegisterWorld) {
  await this.page.goto(`${BASE_URL}/register`);
});

When(
  /^I register with name "([^"]*)", email "([^"]*)" and password "([^"]*)"$/,
  async function (this: RegisterWorld, fullName: string, email: string, password: string) {
    await fillRegistration(this.page, { email, password, fullName });
  },
);

When(
  /^I register with email "([^"]*)", password "([^"]*)" and confirmation "([^"]*)"$/,
  async function (this: RegisterWorld, email: string, password: string, confirmPassword: string) {
    await fillRegistration(this.page, { email, password, confirmPassword });
  },
);

// The backend keeps users while it runs, so each run needs an email nobody has used
When(
  /^I register with a new email, name "([^"]*)" and password "([^"]*)"$/,
  async function (this: RegisterWorld, fullName: string, password: string) {
    this.newEmail = `driver-${Date.now()}-${Math.floor(Math.random() * 1e6)}@sample.app`;
    await fillRegistration(this.page, { email: this.newEmail, password, fullName });
  },
);

When(/^I log in with the new email and password "([^"]*)"$/, async function (this: RegisterWorld, password: string) {
  expect(this.newEmail, 'register with a new email first').toBeDefined();
  await this.page.fill('#email', this.newEmail!);
  await this.page.fill('#password', password);
  await this.page.click('button[type="submit"]');
});

Then('the registration form has no role field', async function (this: RegisterWorld) {
  await expect(this.page.getByRole('button', { name: 'Create account' })).toBeVisible();
  await expect(this.page.locator('#role, [name="role"]')).toHaveCount(0);
});

Then('I should see the check your email page', async function (this: RegisterWorld) {
  await expect(this.page).toHaveURL(`${BASE_URL}/register/check-email`);
  await expect(this.page.locator('h1')).toHaveText('Check your email');
});

Then(/^I should see the field error "([^"]*)"$/, async function (this: RegisterWorld, message: string) {
  await expect(this.page.getByText(message, { exact: true })).toBeVisible();
});

Then('I am still on the registration page', async function (this: RegisterWorld) {
  await expect(this.page).toHaveURL(`${BASE_URL}/register`);
});

Then('I am on the main page', async function (this: RegisterWorld) {
  await expect(this.page).toHaveURL(`${BASE_URL}/`);
});
