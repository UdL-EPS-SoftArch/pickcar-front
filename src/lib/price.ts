import type { BookingEntity } from "@/types/booking";

// The backend calculates every price (pickcar-API PricingService) and freezes it in the
// booking. The frontend only shows those numbers: never add, multiply or round amounts here.

const SECONDS_PER_DAY = 24 * 60 * 60;

/**
 * Days charged for a rental, the same rule as pickcar-API PricingService: every started day
 * counts, and at least one. Null if a date is missing or invalid, or return is not after pickup.
 * Only used for the "× N days" label; the amounts always come from the backend.
 */
export function rentalDays(pickupTime: string | null | undefined, returnTime: string | null | undefined): number | null {
    if (!pickupTime || !returnTime) return null;
    const pickup = Date.parse(pickupTime);
    const ret = Date.parse(returnTime);
    if (Number.isNaN(pickup) || Number.isNaN(ret) || ret <= pickup) return null;
    // The backend counts whole seconds (Duration#getSeconds)
    const seconds = Math.floor((ret - pickup) / 1000);
    return Math.max(1, Math.ceil(seconds / SECONDS_PER_DAY));
}

/** 0.21 -> "21%", 0.105 -> "10.5%". Null for missing or out-of-range rates */
export function formatTaxRate(rate: number | null | undefined): string | null {
    if (rate === null || rate === undefined || !Number.isFinite(rate) || rate < 0 || rate > 1) return null;
    // toFixed avoids float noise such as 0.07 * 100 = 7.000000000000001
    return `${Number((rate * 100).toFixed(2))}%`;
}

/** What PriceBreakdown shows. Every amount is in cents and comes from the backend */
export interface PriceBreakdownData {
    dailyPriceCents: number | null;
    days: number | null;
    extrasCents: number | null;
    taxRate: number | null;
    taxesCents: number | null;
    totalCents: number | null;
    depositCents: number | null;
}

/** Takes the frozen prices of a booking (its price snapshot, total and deposit) */
export function priceBreakdownFromBooking(booking: BookingEntity): PriceBreakdownData {
    const snapshot = booking.priceSnapshot ?? {};
    return {
        dailyPriceCents: snapshot.dailyPriceCents ?? null,
        days: rentalDays(booking.pickupTime, booking.returnTime),
        extrasCents: snapshot.extrasCents ?? null,
        taxRate: booking.taxRate ?? null,
        taxesCents: snapshot.taxesCents ?? null,
        totalCents: booking.totalAmountCents ?? null,
        depositCents: booking.depositAmountCents ?? null,
    };
}
