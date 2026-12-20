import { Given, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { ApiError } from '../../../src/api/apiError';
import {
  formatCountdown,
  holdRemaining,
  isFinalFailure,
  PAYMENT_FAILURE_MESSAGES,
  paymentFailure,
  type PaymentFailure,
} from '../../../src/lib/payment';

type PaymentWorld = {
  holdExpiresAt?: string | null;
  now?: Date;
  error?: ApiError;
};

const FAILURES: PaymentFailure[] = ['cardDeclined', 'depositDeclined', 'unavailable', 'expired', 'other'];

Given('a hold that expires at {string}', function (this: PaymentWorld, expires: string) {
  this.holdExpiresAt = expires;
});

Given('a booking without a hold date', function (this: PaymentWorld) {
  this.holdExpiresAt = null;
});

// "it is {string}" is defined in booking-actions.steps.ts and sets this.now

Then('the countdown shows {string}', function (this: PaymentWorld, shown: string) {
  expect(formatCountdown(holdRemaining(this.holdExpiresAt, this.now)!.totalSeconds)).toBe(shown);
});

Then(/^the hold is (open|expired)$/, function (this: PaymentWorld, state: string) {
  expect(holdRemaining(this.holdExpiresAt, this.now)!.expired).toBe(state === 'expired');
});

Then('there is no countdown', function (this: PaymentWorld) {
  expect(holdRemaining(this.holdExpiresAt)).toBeNull();
});

Given(/^the backend answers the payment with (\d+), code "([^"]*)" and message "([^"]*)"$/,
  function (this: PaymentWorld, status: string, code: string, message: string) {
    this.error = new ApiError(Number(status), message, { code: code || undefined });
  });

Then('the payment failure is {string}', function (this: PaymentWorld, failure: string) {
  expect(paymentFailure(this.error)).toBe(failure);
});

Then('its message mentions {string}', function (this: PaymentWorld, text: string) {
  const failure = paymentFailure(this.error) as Exclude<PaymentFailure, 'other'>;
  expect(PAYMENT_FAILURE_MESSAGES[failure]).toContain(text);
});

Then('the failures that end the payment are {string}', function (failures: string) {
  expect(FAILURES.filter(isFinalFailure).join(', ')).toBe(failures);
});
