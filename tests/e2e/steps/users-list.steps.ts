import { When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';

Then(/^I see (\d+) users and "([^"]*)"$/, async function (count: string, pageText: string) {
  await expect(this.page.locator('main ul > li')).toHaveCount(Number(count));
  await expect(this.page.getByRole('navigation', { name: 'Pagination' })).toContainText(pageText);
});

When('I go to the next page', async function () {
  await this.page.getByRole('navigation', { name: 'Pagination' }).getByRole('link', { name: 'Next' }).click();
});

When('I go to the previous page', async function () {
  await this.page.getByRole('navigation', { name: 'Pagination' }).getByRole('link', { name: 'Previous' }).click();
});

When('I reload the page', async function () {
  await this.page.reload();
});

Then(/^I see the empty state "([^"]*)"$/, async function (title: string) {
  await expect(this.page.getByTestId('empty-state')).toContainText(title);
});
