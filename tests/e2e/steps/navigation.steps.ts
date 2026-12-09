import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';

const list = (labels: string) => labels.split(',').map((label) => label.trim());

Given(/^I am logged in as "([^"]*)" with password "([^"]*)"$/, async function (email: string, password: string) {
  await this.page.goto('http://localhost:3000/login');
  await this.page.fill('#email', email);
  await this.page.fill('#password', password);
  await this.page.click('button[type="submit"]');
  // Each role lands on its own home (#16): just wait to leave the login page
  await this.page.waitForURL((url: URL) => url.pathname !== '/login');
});

Given(/^I use a screen (\d+) pixels wide$/, async function (width: string) {
  await this.page.setViewportSize({ width: Number(width), height: 740 });
});

Then(/^the header shows the links "([^"]*)"$/, async function (labels: string) {
  const header = this.page.locator('header');
  for (const name of list(labels)) {
    await expect(header.getByRole('link', { name, exact: true }).first()).toBeVisible();
  }
});

Then(/^the header does not show the links "([^"]*)"$/, async function (labels: string) {
  const header = this.page.locator('header');
  // Wait for the session to load so links are final before checking what is missing
  await expect(header.getByRole('link').nth(1)).toBeVisible();
  for (const name of list(labels)) {
    await expect(header.getByRole('link', { name, exact: true })).toHaveCount(0);
  }
});

When('I open the user menu', async function () {
  await this.page.getByTestId('current-user').click();
});

Then(/^the user menu shows "([^"]*)"$/, async function (labels: string) {
  const menu = this.page.getByRole('menu');
  for (const name of list(labels)) {
    await expect(menu.getByRole('menuitem', { name, exact: true })).toBeVisible();
  }
});

Then('the page has no horizontal scroll', async function () {
  await expect(this.page.locator('header')).toBeVisible();
  const overflow = await this.page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

When('I open the mobile menu with the keyboard', async function () {
  await this.page.getByRole('button', { name: 'Open menu' }).focus();
  await this.page.keyboard.press('Enter');
});

Then(/^the mobile menu shows the links "([^"]*)"$/, async function (labels: string) {
  const menu = this.page.getByRole('dialog', { name: 'Menu' });
  for (const name of list(labels)) {
    await expect(menu.getByRole('link', { name, exact: true })).toBeVisible();
  }
});

When(/^I press "([^"]*)"$/, async function (key: string) {
  await this.page.keyboard.press(key);
});

Then('the mobile menu is closed', async function () {
  await expect(this.page.getByRole('dialog', { name: 'Menu' })).toHaveCount(0);
});
