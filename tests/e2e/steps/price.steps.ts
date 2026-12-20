import { Given, When, Then, DataTable } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { formatTaxRate, priceBreakdownFromBooking, rentalDays, type PriceBreakdownData } from '../../../src/lib/price';
import type { BookingEntity } from '../../../src/types/booking';

type PriceWorld = {
  days?: number | null;
  taxLabel?: string | null;
  booking?: BookingEntity;
  breakdown?: PriceBreakdownData;
};

const valueOrNull = (text: string) => (text === 'null' ? null : Number(text));

When('I count the rental days from {string} to {string}', function (this: PriceWorld, pickup: string, ret: string) {
  this.days = rentalDays(pickup, ret);
});

Then(/^the rental lasts (\d+|null) days$/, function (this: PriceWorld, days: string) {
  expect(this.days).toBe(valueOrNull(days));
});

When(/^I format the tax rate (\S+)$/, function (this: PriceWorld, rate: string) {
  this.taxLabel = formatTaxRate(valueOrNull(rate));
});

Then('the tax rate label is {string}', function (this: PriceWorld, label: string) {
  expect(this.taxLabel ?? '').toBe(label);
});

Given('a booking from {string} to {string} with these prices:', function (this: PriceWorld, pickupTime: string, returnTime: string, table: DataTable) {
  const prices = Object.fromEntries(Object.entries(table.rowsHash()).map(([key, value]) => [key, Number(value)]));
  this.booking = {
    pickupTime,
    returnTime,
    priceSnapshot: { dailyPriceCents: prices.dailyPriceCents, extrasCents: prices.extrasCents, taxesCents: prices.taxesCents },
    taxRate: prices.taxRate,
    totalAmountCents: prices.totalAmountCents,
    depositAmountCents: prices.depositAmountCents,
  };
});

Given('a booking from {string} to {string} with no prices', function (this: PriceWorld, pickupTime: string, returnTime: string) {
  this.booking = { pickupTime, returnTime };
});

When('I build its price breakdown', function (this: PriceWorld) {
  this.breakdown = priceBreakdownFromBooking(this.booking!);
});

Then('the breakdown is:', function (this: PriceWorld, table: DataTable) {
  const expected = Object.fromEntries(Object.entries(table.rowsHash()).map(([key, value]) => [key, valueOrNull(value)]));
  expect(this.breakdown).toEqual(expected);
});
