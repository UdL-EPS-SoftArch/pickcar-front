import { Given, When, Then, DataTable } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { BOOKING_TABS, bookingsInTab, countByTab, pageOf, tabFromSearchParam, tabOfStatus, type BookingTab } from '../../../src/lib/bookings';
import type { Page } from '../../../src/api/pagination';

type Row = { name: string; status: string; pickupTime: string };
type TabsWorld = { tab?: BookingTab; bookings?: Row[]; list?: number[]; paged?: Page<number> };

const tabByKey = (key: string) => BOOKING_TABS.find((tab) => tab.key === key)!;
const asRows = (rows: Row[]) => rows as unknown as Parameters<typeof bookingsInTab>[0];

Then('a {string} booking is in the {string} tab', function (status: string, tab: string) {
  expect(tabOfStatus(status)?.key).toBe(tab);
});

Then('a {string} booking is in no tab', function (status: string) {
  expect(tabOfStatus(status)).toBeNull();
});

When('I read the tab {string} from the address', function (this: TabsWorld, param: string) {
  this.tab = tabFromSearchParam(param || undefined);
});

Then('the selected tab is {string}', function (this: TabsWorld, key: string) {
  expect(this.tab?.key).toBe(key);
});

Given('these bookings:', function (this: TabsWorld, table: DataTable) {
  this.bookings = table.hashes().map((row) => ({ name: row.name, status: row.status, pickupTime: row.pickup }));
});

Then('the {string} tab lists {string}', function (this: TabsWorld, key: string, names: string) {
  const listed = (bookingsInTab(asRows(this.bookings!), tabByKey(key)) as unknown as Row[]).map((row) => row.name);
  expect(listed.join(', ')).toBe(names);
});

Then('the tab counts are upcoming {int}, active {int}, past {int} and cancelled {int}',
  function (this: TabsWorld, upcoming: number, active: number, past: number, cancelled: number) {
    expect(countByTab(asRows(this.bookings!))).toEqual({ upcoming, active, past, cancelled });
  });

Given('a list of {int} bookings', function (this: TabsWorld, total: number) {
  this.list = Array.from({ length: total }, (_, i) => i);
});

When('I take page {int} with {int} per page', function (this: TabsWorld, page: number, size: number) {
  this.paged = pageOf(this.list!, page, size);
});

Then('I get {int} bookings on page {int} of {int}', function (this: TabsWorld, items: number, number: number, pages: number) {
  expect(this.paged!.items).toHaveLength(items);
  expect(this.paged!.page.number).toBe(number);
  expect(this.paged!.page.totalPages).toBe(pages);
  expect(this.paged!.page.totalElements).toBe(this.list!.length);
});
