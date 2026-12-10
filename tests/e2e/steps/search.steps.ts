import { When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { Page } from 'playwright';
import { toLocalInputValue, toZonedIso } from '../../../src/lib/dates';

import { BASE_URL as BASE } from '../support/config';

/** ISO with offset, `days` from now at 10:00 local time */
function isoDaysFromNow(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(10, 0, 0, 0);
  return toZonedIso(toLocalInputValue(date));
}

function searchUrl(location: string, fromDays: string, toDays: string, extra = ''): string {
  const params = new URLSearchParams({ location, start: isoDaysFromNow(Number(fromDays)), end: isoDaysFromNow(Number(toDays)) });
  return `${BASE}/search?${params}${extra ? `&${extra}` : ''}`;
}

/** The visible filters form: the drawer's on phones, the sidebar's on desktop */
function filters(page: Page) {
  return page.getByRole('form', { name: 'Search filters' }).locator('visible=true');
}

When(/^I open the search for "([^"]*)" from (-?\d+) days to (-?\d+) days from now$/, async function (location: string, from: string, to: string) {
  await this.page.goto(searchUrl(location, from, to));
});

When(/^I open the search for "([^"]*)" from (-?\d+) days to (-?\d+) days from now with "([^"]*)"$/, async function (location: string, from: string, to: string, extra: string) {
  await this.page.goto(searchUrl(location, from, to, extra));
});

When(/^I filter by transmission "([^"]*)", category "([^"]*)" and max price "([^"]*)"$/, async function (transmission: string, category: string, maxPrice: string) {
  const form = filters(this.page);
  await form.getByLabel('Transmission').selectOption({ label: transmission });
  await form.getByLabel('Category').selectOption({ label: category });
  await form.getByLabel('Max price per day (€)').fill(maxPrice);
  await form.getByRole('button', { name: 'Apply filters' }).click();
});

Then(/^the address has "([^"]*)", "([^"]*)" and "([^"]*)"$/, async function (first: string, second: string, third: string) {
  for (const part of [first, second, third]) {
    await expect(this.page).toHaveURL(new RegExp(`[?&]${part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
  }
});

Then(/^the address still has the location "([^"]*)" and the dates$/, async function (location: string) {
  const url = new URL(this.page.url());
  expect(url.searchParams.get('location')).toBe(location);
  expect(url.searchParams.get('start')).toMatch(/[+-]\d{2}:\d{2}$/);
  expect(url.searchParams.get('end')).toMatch(/[+-]\d{2}:\d{2}$/);
});

Then(/^the filters show transmission "([^"]*)", category "([^"]*)" and max price "([^"]*)"$/, async function (transmission: string, category: string, maxPrice: string) {
  const form = filters(this.page);
  await expect(form.getByLabel('Transmission')).toHaveValue(transmission);
  await expect(form.getByLabel('Category')).toHaveValue(category);
  await expect(form.getByLabel('Max price per day (€)')).toHaveValue(maxPrice);
});

Then(/^I see the search error "([^"]*)"$/, async function (message: string) {
  await expect(this.page.getByTestId('search-error')).toContainText(message);
});

When('I open the filters drawer', async function () {
  await this.page.getByRole('button', { name: 'Filters' }).click();
  await expect(this.page.getByRole('dialog', { name: 'Filters' })).toBeVisible();
});

Then('the filters drawer is closed', async function () {
  await expect(this.page.getByRole('dialog', { name: 'Filters' })).toHaveCount(0);
});
