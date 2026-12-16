// Relative import: the e2e steps load this file with ts-node, which has no @/ alias
import { isApiError } from "../api/apiError";

// Paying a PENDING_PAYMENT booking (#27). The backend has no payment endpoint for drivers yet
// (#1, gap B13): BookingService.payBooking calls the one proposed there.

/** Time left on a booking's hold, never negative */
export type HoldRemaining = { expired: boolean; totalSeconds: number };

/**
 * Time left until `holdExpiresAt`. The backend refuses to pay once the hold has passed, even
 * before its expiry job moves the booking to EXPIRED, so zero means expired. A missing or
 * unreadable date is not an expired hold: the backend decides then.
 */
export function holdRemaining(holdExpiresAt: string | null | undefined, now: Date = new Date()): HoldRemaining | null {
    if (!holdExpiresAt) return null;
    const expires = new Date(holdExpiresAt).getTime();
    if (Number.isNaN(expires)) return null;
    const totalSeconds = Math.max(0, Math.floor((expires - now.getTime()) / 1000));
    return { expired: totalSeconds === 0, totalSeconds };
}

/** "14:05" for minutes and seconds, "1:02:09" once there is an hour or more */
export function formatCountdown(totalSeconds: number): string {
    const seconds = Math.max(0, Math.floor(totalSeconds));
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    const pad = (n: number) => String(n).padStart(2, "0");
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export type PaymentFailure = "cardDeclined" | "depositDeclined" | "unavailable" | "expired" | "other";

/**
 * What went wrong with a payment. Uses the `code` proposed for the endpoint (B13) and, until
 * the error format is agreed (B6), the messages pickcar-API PaymentService already throws.
 */
export function paymentFailure(error: unknown): PaymentFailure {
    if (!isApiError(error)) return "other";
    switch (error.code) {
        case "CARD_DECLINED": return "cardDeclined";
        case "DEPOSIT_DECLINED": return "depositDeclined";
        case "HOLD_EXPIRED": return "expired";
        case "NOT_PENDING_PAYMENT": return "unavailable";
    }
    if (/payment hold of this booking has expired/i.test(error.message)) return "expired";
    if (/only pending_payment bookings can be paid/i.test(error.message)) return "unavailable";
    return "other";
}

export const PAYMENT_FAILURE_MESSAGES: Record<Exclude<PaymentFailure, "other">, string> = {
    cardDeclined: "Your card was declined and nothing was charged. Try another card.",
    depositDeclined: "The rental is paid, but the deposit could not be held on this card. Try another card: the rental is not charged again.",
    unavailable: "This car is no longer available for you: the booking is not waiting for payment any more.",
    expired: "The hold on this car has expired, so the booking can no longer be paid.",
};

/** Failures after which paying again cannot work: the page offers a new search instead */
export function isFinalFailure(failure: PaymentFailure): boolean {
    return failure === "unavailable" || failure === "expired";
}

/**
 * Payment methods while the payment provider is not decided (frontend README, Open
 * Question 2). pickcar-API's simulated gateway accepts any id and declines those starting
 * with "pm_card_declined", like Stripe's test cards.
 */
export const TEST_PAYMENT_METHODS = [
    { id: "pm_card_visa", label: "Test Visa card (accepted)" },
    { id: "pm_card_declined", label: "Test card that is declined" },
] as const;
