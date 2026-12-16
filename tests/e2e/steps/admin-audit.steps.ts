import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { postHal } from '../../../src/api/halClient';
import { UsersService } from '../../../src/api/userApi';
import { idFromUri } from '../../../src/lib/hal';
import { auditFiltersFromParams, auditQuery, matchesAuditFilters, type AuditFilters } from '../../../src/lib/audit';
import { SEEDED_USERS } from '../support/config';

type AuditWorld = {
  page: import('@playwright/test').Page;
  lastRecordId?: string;
  adminId?: string;
  auditFilters?: AuditFilters;
};

const admin = {
  getAuth: async () => `Basic ${Buffer.from(`${SEEDED_USERS.admin.email}:${SEEDED_USERS.admin.password}`).toString('base64')}`,
};

const rows = (world: AuditWorld) => world.page.getByTestId('audit-row');

Given(/^the admin has created (\d+) records? through the API$/, async function (this: AuditWorld, count: string) {
  for (let i = 0; i < Number(count); i++) {
    const record = await postHal('/records', { name: `audit-e2e-${Date.now()}-${i}` }, admin);
    this.lastRecordId = idFromUri(record.original().uri as string) ?? undefined;
  }
});

Given('the admin has renamed themself through the API', async function (this: AuditWorld) {
  const service = new UsersService(admin);
  const me = await service.getCurrentUser();
  this.adminId = idFromUri(me!.uri) ?? undefined;
  await service.updateUser(this.adminId!, { fullName: `Admin ${Date.now()}` });
});

When(/^I filter the audit log by action "([^"]*)" and entity type "([^"]*)"$/, async function (this: AuditWorld, action: string, type: string) {
  await this.page.getByLabel('Action', { exact: true }).selectOption({ label: action });
  await this.page.getByLabel('Entity type', { exact: true }).selectOption({ label: type });
  await this.page.getByRole('button', { name: 'Filter' }).click();
  await this.page.waitForURL(/\/admin\/audit\?/);
});

When('I filter the audit log by actor {string}', async function (this: AuditWorld, email: string) {
  await this.page.getByLabel('Actor', { exact: true }).selectOption({ label: email });
  await this.page.getByRole('button', { name: 'Filter' }).click();
  await this.page.waitForURL(/\/admin\/audit\?actor=/);
});

When('I filter the audit log from {string} to {string}', async function (this: AuditWorld, from: string, to: string) {
  await this.page.getByLabel('From', { exact: true }).fill(from);
  await this.page.getByLabel('To', { exact: true }).fill(to);
  await this.page.getByRole('button', { name: 'Filter' }).click();
  await this.page.waitForURL(/\/admin\/audit\?/);
});

Then(/^the newest audit entry is a "([^"]*)" of the last record by "([^"]*)"$/, async function (this: AuditWorld, action: string, actor: string) {
  const row = rows(this).first();
  await expect(row.getByTestId('audit-action')).toHaveText(action);
  await expect(row.getByTestId('audit-entity')).toHaveText(`Record #${this.lastRecordId}`);
  await expect(row).toContainText(actor);
});

Then('the URL has the audit filters {string}', async function (this: AuditWorld, query: string) {
  // Retries: a pagination link navigates on the client
  await expect(this.page).toHaveURL((url) => url.search === `?${query}`);
});

Then(/^every audit entry is an? "([^"]*)" of a "([^"]*)"$/, async function (this: AuditWorld, action: string, type: string) {
  await expect(rows(this).first()).toBeVisible();
  for (const text of await rows(this).getByTestId('audit-action').allInnerTexts()) expect(text).toBe(action);
  for (const text of await rows(this).getByTestId('audit-entity').allInnerTexts()) expect(text).toMatch(new RegExp(`^${type} #\\d+$`));
});

Then('every audit entry is by {string}', async function (this: AuditWorld, actor: string) {
  await expect(rows(this).first()).toBeVisible();
  for (const text of await rows(this).allInnerTexts()) expect(text).toContain(actor);
});

Then("the newest audit entry links to the admin's user page", async function (this: AuditWorld) {
  const link = rows(this).first().getByTestId('audit-entity').getByRole('link');
  await expect(link).toHaveText(`User #${this.adminId}`);
  await expect(link).toHaveAttribute('href', `/users/${this.adminId}`);
});

Then('I see {int} audit entries', async function (this: AuditWorld, count: number) {
  await expect(rows(this)).toHaveCount(count);
});

Then('I see the audit filter error {string}', async function (this: AuditWorld, message: string) {
  await expect(this.page.getByTestId('audit-filter-error')).toHaveText(message);
});

Given('the audit filters {string}', function (this: AuditWorld, query: string) {
  this.auditFilters = auditFiltersFromParams(Object.fromEntries(new URLSearchParams(query)));
});

Then('the audit log asks the backend for {string}', function (this: AuditWorld, path: string) {
  expect(auditQuery(this.auditFilters!).path).toBe(path);
});

Then('the frontend still filters by {string}', function (this: AuditWorld, rest: string) {
  const { rest: left } = auditQuery(this.auditFilters!);
  expect(Object.entries(left).filter(([, v]) => v).map(([k]) => k).join(', ')).toBe(rest);
});

Then('the audit filters kept are {string}', function (this: AuditWorld, keys: string) {
  expect(Object.keys(this.auditFilters!).join(', ')).toBe(keys);
});

Then(/^an entry made at local time "([^"]*)" is (shown|hidden)$/, function (this: AuditWorld, time: string, shown: string) {
  // No offset: parsed in the local time zone, like the filter's days
  const timestamp = new Date(time).toISOString();
  expect(matchesAuditFilters({ action: 'CREATE', entityType: 'Record', timestamp }, this.auditFilters!)).toBe(shown === 'shown');
});
