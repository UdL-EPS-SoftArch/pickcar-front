import { When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';

const tabs = (page: import('playwright').Page) => page.getByRole('navigation', { name: 'Booking groups' }).getByRole('link');

Then('the booking tabs are {string}', async function (labels: string) {
  // Each tab also shows its count, e.g. "Upcoming 0"
  const texts = (await tabs(this.page).allInnerTexts()).map((text) => text.replace(/\s*\d+\s*$/, '').trim());
  expect(texts.join(', ')).toBe(labels);
});

When('I open the {string} booking tab', async function (label: string) {
  await tabs(this.page).filter({ hasText: label }).click();
});

Then('the {string} booking tab is selected', async function (label: string) {
  await expect(this.page.locator('nav[aria-label="Booking groups"] a[aria-current="page"]')).toContainText(label);
});

Then('the address has the booking tab {string}', async function (key: string) {
  await this.page.waitForURL((url: URL) => url.searchParams.get('tab') === key);
});
