import { When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { formatCents, parseEurosToCents } from '../../../src/lib/money';

type MoneyWorld = { formatted?: string; parsed?: number | null };

const valueOrNull = (text: string) => (text === 'null' ? null : Number(text));

When(/^I format (-?\d+|null) cents$/, function (this: MoneyWorld, cents: string) {
  this.formatted = formatCents(valueOrNull(cents));
});

Then(/^the formatted amount is "([^"]*)"$/, function (this: MoneyWorld, text: string) {
  // Intl separates the € sign with a no-break space
  expect(this.formatted?.replace(/ /g, ' ')).toBe(text);
});

When(/^I parse the amount "([^"]*)"$/, function (this: MoneyWorld, input: string) {
  this.parsed = parseEurosToCents(input);
});

Then(/^the amount in cents is (\d+|null)$/, function (this: MoneyWorld, cents: string) {
  expect(this.parsed).toBe(valueOrNull(cents));
  if (this.parsed !== null) expect(Number.isInteger(this.parsed)).toBe(true);
});
