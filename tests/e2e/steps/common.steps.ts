import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { Page } from 'playwright';
import { BASE_URL, SEEDED_USERS } from '../support/config';

// Steps shared by every feature: opening pages, logging in, and generic checks.

/** Logs in through the form and waits until the app leaves the login page */
export async function logIn(page: Page, email: string, password: string) {
  await page.goto(`${BASE_URL}/login`);
  await page.fill('#email', email);
  await page.fill('#password', password);
  await page.click('button[type="submit"]');
  // Each role lands on its own home (#16): just wait to leave the login page
  await page.waitForURL((url: URL) => url.pathname !== '/login');
}

Given('I open the main page', async function () {
  await this.page.goto(BASE_URL);
});

Given('I open the login page', async function () {
  await this.page.goto(`${BASE_URL}/login`);
});

Given(/^I open the page "([^"]*)"$/, async function (path: string) {
  await this.page.goto(`${BASE_URL}${path}`);
});

When('I reload the page', async function () {
  await this.page.reload();
});

Given(/^I am logged in as "([^"]*)" with password "([^"]*)"$/, async function (email: string, password: string) {
  await logIn(this.page, email, password);
});

// Seeded users (backend profile `test`). There is no seeded company user yet.
Given(/^I am logged in as (?:a|an) (driver|admin)$/, async function (role: keyof typeof SEEDED_USERS) {
  const { email, password } = SEEDED_USERS[role];
  await logIn(this.page, email, password);
});

Then(/^I should be on the page "([^"]*)"$/, async function (path: string) {
  await expect(this.page).toHaveURL(`${BASE_URL}${path}`);
});

Then(/^the page heading is "([^"]*)"$/, async function (heading: string) {
  await expect(this.page.locator('h1')).toHaveText(heading);
});

Then(/^I should see the field error "([^"]*)"$/, async function (message: string) {
  await expect(this.page.getByText(message, { exact: true })).toBeVisible();
});
