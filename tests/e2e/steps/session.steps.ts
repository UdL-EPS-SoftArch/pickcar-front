import { When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { Page } from 'playwright';

const BASE = 'http://localhost:3000';
const SESSION_COOKIE = 'MYAPP_AUTH';

async function sessionCookie(page: Page) {
  const cookies = await page.context().cookies(BASE);
  return cookies.find((cookie) => cookie.name === SESSION_COOKIE);
}

Then('the session cookie is httpOnly and expires in 8 hours', async function () {
  const cookie = await sessionCookie(this.page);
  expect(cookie, 'session cookie after login').toBeDefined();
  expect(cookie!.httpOnly).toBe(true);
  expect(cookie!.sameSite).toBe('Strict');
  const hoursLeft = (cookie!.expires - Date.now() / 1000) / 3600;
  expect(hoursLeft).toBeGreaterThan(7.9);
  expect(hoursLeft).toBeLessThanOrEqual(8);
});

Then('scripts on the page cannot read the session', async function () {
  const visibleCookies: string = await this.page.evaluate(() => document.cookie);
  expect(visibleCookies).not.toContain(SESSION_COOKIE);
});

Then('the browser storage holds no credentials', async function () {
  const stored: string = await this.page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }));
  expect(stored).not.toContain(SESSION_COOKIE);
  expect(stored).not.toContain('Basic ');
});

Then('there is no session cookie', async function () {
  await expect.poll(async () => (await sessionCookie(this.page))?.value ?? '').toBe('');
});

When(/^another site sends a POST to "([^"]*)"$/, async function (path: string) {
  const res = await this.page.request.post(`${BASE}${path}`, {
    headers: { Origin: 'https://evil.example', 'Content-Type': 'application/json' },
    data: { email: 'csrf@sample.app', password: 'password123' },
  });
  this.lastStatus = res.status();
});

Then(/^the response status is (\d+)$/, async function (status: string) {
  expect(this.lastStatus).toBe(Number(status));
});
