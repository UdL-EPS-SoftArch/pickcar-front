import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { dateRangeErrors, parseLocalInputValue, toZonedIso } from '../../../src/lib/dates';

type DatesWorld = {
  now?: Date;
  errors?: { pickup?: string; dropoff?: string };
  local?: string;
  zoned?: string;
};

Given(/^the time is "([^"]*)"$/, function (this: DatesWorld, local: string) {
  this.now = parseLocalInputValue(local)!;
});

When(/^I check the pickup "([^"]*)" and the return "([^"]*)"$/, function (this: DatesWorld, pickup: string, dropoff: string) {
  this.errors = dateRangeErrors(pickup, dropoff, this.now);
});

Then(/^the pickup error is "([^"]*)"$/, function (this: DatesWorld, message: string) {
  expect(this.errors?.pickup ?? '').toBe(message);
});

Then(/^the return error is "([^"]*)"$/, function (this: DatesWorld, message: string) {
  expect(this.errors?.dropoff ?? '').toBe(message);
});

When(/^I convert the local time "([^"]*)" for the backend$/, function (this: DatesWorld, local: string) {
  this.local = local;
  this.zoned = toZonedIso(local);
});

Then(/^the result is "([^"]*)" followed by the UTC offset$/, function (this: DatesWorld, prefix: string) {
  expect(this.zoned).toMatch(new RegExp(`^${prefix}[+-]\\d{2}:\\d{2}$`));
});

Then('it is the same instant as the local time', function (this: DatesWorld) {
  expect(new Date(this.zoned!).getTime()).toBe(parseLocalInputValue(this.local)!.getTime());
});
