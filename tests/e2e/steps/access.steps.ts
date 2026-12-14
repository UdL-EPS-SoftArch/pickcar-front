import { Given, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';

const BASE = 'http://localhost:3000';
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

Given(/^I open the page "([^"]*)"$/, async function (path: string) {
  await this.page.goto(`${BASE}${path}`);
});

Then(/^I should be on the login page with next "([^"]*)"$/, async function (next: string) {
  await expect(this.page).toHaveURL(new RegExp(`/login\\?next=${escape(encodeURIComponent(next))}$`));
  await expect(this.page.locator('#email')).toBeVisible();
});

Then('I should be on the login page', async function () {
  await expect(this.page).toHaveURL(/\/login(\?|$)/);
  await expect(this.page.locator('#email')).toBeVisible();
});

Then(/^I should be on the page "([^"]*)"$/, async function (path: string) {
  await expect(this.page).toHaveURL(`${BASE}${path}`);
});

Then(/^the page heading is "([^"]*)"$/, async function (heading: string) {
  await expect(this.page.locator('h1')).toHaveText(heading);
});

Then('I should see the access denied page', async function () {
  await expect(this.page).toHaveURL(`${BASE}/forbidden`);
  await expect(this.page.locator('h1')).toHaveText('Access denied');
});
