import { When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';

// "Given I open the main page" is defined in login.steps.ts

/** Local "YYYY-MM-DDTHH:mm" value for a datetime-local input, `days` from now at 10:00. */
function localDateTime(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(10, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

When(
  /^I search cars in "([^"]*)" from (-?\d+) days to (-?\d+) days from now$/,
  async function (location: string, fromDays: string, toDays: string) {
    await this.page.fill('#location', location);
    await this.page.fill('#pickup', localDateTime(Number(fromDays)));
    await this.page.fill('#dropoff', localDateTime(Number(toDays)));
    await this.page.getByRole('button', { name: 'Search' }).click();
  },
);

Then(/^I should be on the search page for "([^"]*)"$/, async function (location: string) {
  await this.page.waitForURL(/\/search\?/);
  const url = new URL(this.page.url());
  expect(url.searchParams.get('location')).toBe(location);
  expect(url.searchParams.get('start')).not.toBeNull();
  expect(url.searchParams.get('end')).not.toBeNull();
});

Then(/^I should see the search error "([^"]*)"$/, async function (message: string) {
  await expect(this.page.getByRole('alert').filter({ hasText: message })).toBeVisible();
});

Then('I should still be on the main page', async function () {
  expect(new URL(this.page.url()).pathname).toBe('/');
});

Then('the search dates in the address carry a UTC offset', async function () {
  await this.page.waitForURL(/\/search\?/);
  const url = new URL(this.page.url());
  for (const name of ['start', 'end']) {
    expect(url.searchParams.get(name)).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00[+-]\d{2}:\d{2}$/);
  }
});

Then('the pickup date cannot be earlier than now', async function () {
  // `min` is added in the browser; it is the current minute
  const pickup = this.page.locator('#pickup');
  await expect(pickup).toHaveAttribute('min', /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
  const min = await pickup.getAttribute('min');
  expect(Math.abs(new Date(min!).getTime() - Date.now())).toBeLessThan(2 * 60_000);
});

When(/^I pick a pickup (\d+) days from now$/, async function (days: string) {
  this.pickedPickup = localDateTime(Number(days));
  await this.page.fill('#pickup', this.pickedPickup);
});

Then('the return date cannot be earlier than the pickup', async function () {
  await expect(this.page.locator('#dropoff')).toHaveAttribute('min', this.pickedPickup);
});

When('I move with Tab from the location field', async function () {
  await this.page.focus('#location');
  await this.page.keyboard.press('Tab');
});

Then('the focus goes to the pickup date and then to the return date', async function () {
  await expect(this.page.locator('#pickup')).toBeFocused();
  // datetime-local has one Tab stop per part (day, month, year, hour, minute…)
  for (let i = 0; i < 8 && !(await this.page.locator('#dropoff').evaluate((el: Element) => el === document.activeElement)); i++) {
    await this.page.keyboard.press('Tab');
  }
  await expect(this.page.locator('#dropoff')).toBeFocused();
});
