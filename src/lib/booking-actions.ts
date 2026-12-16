import type { BookingEntity, PaymentEntity, PaymentType } from "@/types/booking";

// What a driver can do with a booking, and what its payments say about the deposit.
// The rules follow the booking lifecycle in the pickcar-API README.

export type BookingAction = "pay" | "cancel" | "checkIn" | "checkOut" | "reportIncident";

export const BOOKING_ACTION_LABELS: Record<BookingAction, string> = {
    pay: "Pay",
    cancel: "Cancel booking",
    checkIn: "Check in",
    checkOut: "Check out",
    reportIncident: "Report an incident",
};

/** Issue that brings each action still to come (pay is #27, cancel #30: both done) */
export const BOOKING_ACTION_ISSUES: Record<Exclude<BookingAction, "pay" | "cancel">, number> = {
    checkIn: 44,
    checkOut: 45,
    reportIncident: 46,
};

/** Same calendar day in the local time zone of whoever runs this (the Next.js server) */
function sameLocalDay(a: Date, b: Date): boolean {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/**
 * Actions valid for the booking's status, in display order:
 * - PENDING_PAYMENT: pay and cancel
 * - CONFIRMED: cancel, and check in on the pickup day
 * - ACTIVE: check out and report an incident
 * - COMPLETED: report an incident
 * Cancel also needs the backend's refund preview: it is null when the booking can no longer be cancelled.
 */
export function bookingActions(
    booking: Pick<BookingEntity, "status" | "pickupTime" | "refundPreviewCents">,
    now: Date = new Date(),
): BookingAction[] {
    const canCancel = booking.refundPreviewCents !== null && booking.refundPreviewCents !== undefined;
    switch (booking.status) {
        case "PENDING_PAYMENT":
            return canCancel ? ["pay", "cancel"] : ["pay"];
        case "CONFIRMED": {
            const pickup = new Date(booking.pickupTime);
            const pickupDay = !Number.isNaN(pickup.getTime()) && sameLocalDay(pickup, now);
            return [...(pickupDay ? ["checkIn" as const] : []), ...(canCancel ? ["cancel" as const] : [])];
        }
        case "ACTIVE":
            return ["checkOut", "reportIncident"];
        case "COMPLETED":
            return ["reportIncident"];
        default:
            return [];
    }
}

export const PAYMENT_TYPE_LABELS: Record<PaymentType, string> = {
    CHARGE: "Rental charge",
    DEPOSIT_HOLD: "Deposit hold",
    REFUND: "Refund",
    DEPOSIT_RELEASE: "Deposit released",
    DEPOSIT_CAPTURE: "Deposit charged",
};

export type DepositState = "none" | "held" | "released" | "captured";

export const DEPOSIT_STATE_LABELS: Record<DepositState, string> = {
    none: "Not held yet",
    held: "Held on your card",
    released: "Released",
    captured: "Charged for an incident",
};

/**
 * Where the deposit is, from the succeeded deposit payments: captured or released wins
 * over held, because both come after the hold. Failed and pending payments do not count.
 */
export function depositState(payments: Pick<PaymentEntity, "type" | "status">[]): DepositState {
    const done = new Set(payments.filter((payment) => payment.status === "SUCCEEDED").map((payment) => payment.type));
    if (done.has("DEPOSIT_CAPTURE")) return "captured";
    if (done.has("DEPOSIT_RELEASE")) return "released";
    if (done.has("DEPOSIT_HOLD")) return "held";
    return "none";
}

/**
 * The refund rules of each policy, as pickcar-API RefundCalculator applies them to what was
 * paid. Only text: the amount the driver gets always comes from the backend's refund preview.
 */
export const CANCELLATION_POLICY_RULES: Record<string, string> = {
    FLEXIBLE: "Full refund if you cancel at least 24 hours before pickup. No refund after that.",
    STRICT: "Full refund up to 7 days before pickup, half up to 48 hours before, and no refund after that.",
};

export function cancellationPolicyRule(policy: string | null | undefined): string | null {
    return policy ? CANCELLATION_POLICY_RULES[policy] ?? null : null;
}
