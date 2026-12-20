import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { bookingActions, cancellationPolicyRule, depositState } from '../../../src/lib/booking-actions';
import type { BookingEntity, PaymentEntity } from '../../../src/types/booking';

type ActionsWorld = {
  booking?: Pick<BookingEntity, 'status' | 'pickupTime' | 'refundPreviewCents'>;
  now?: Date;
  payments?: Pick<PaymentEntity, 'type' | 'status'>[];
};

Given(/^a "([A-Z_]+)" booking picked up on "([^"]+)" with a refund preview of (\d+|null)$/,
  function (this: ActionsWorld, status: string, pickupTime: string, refund: string) {
    this.booking = {
      status: status as BookingEntity['status'],
      pickupTime,
      refundPreviewCents: refund === 'null' ? null : Number(refund),
    };
  });

When('it is {string}', function (this: ActionsWorld, now: string) {
  this.now = new Date(now);
});

Then('the booking actions are {string}', function (this: ActionsWorld, actions: string) {
  expect(bookingActions(this.booking!, this.now).join(', ')).toBe(actions);
});

Given('the booking payments {string}', function (this: ActionsWorld, list: string) {
  this.payments = list.split(',').map((item) => item.trim()).filter(Boolean).map((item) => {
    const [type, status] = item.split(' ');
    return { type, status } as Pick<PaymentEntity, 'type' | 'status'>;
  });
});

Then('the deposit is {string}', function (this: ActionsWorld, state: string) {
  expect(depositState(this.payments!)).toBe(state);
});

Then('the rule of the {string} policy mentions {string}', function (policy: string, text: string) {
  expect(cancellationPolicyRule(policy)).toContain(text);
});

Then('the {string} policy has no rule', function (policy: string) {
  expect(cancellationPolicyRule(policy)).toBeNull();
});
