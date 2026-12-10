import { Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';

import { BASE_URL as BASE } from '../support/config';

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

Then(/^I should be on the login page with next "([^"]*)"$/, async function (next: string) {
  await expect(this.page).toHaveURL(new RegExp(`/login\\?next=${escape(encodeURIComponent(next))}$`));
  await expect(this.page.locator('#email')).toBeVisible();
});

Then('I should be on the login page', async function () {
  await expect(this.page).toHaveURL(/\/login(\?|$)/);
  await expect(this.page.locator('#email')).toBeVisible();
});

Then('I should see the access denied page', async function () {
  await expect(this.page).toHaveURL(`${BASE}/forbidden`);
  await expect(this.page.locator('h1')).toHaveText('Access denied');
});
