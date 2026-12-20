import type { Resource } from "halfred";
import type { BookingStatus, PaymentStatus } from "@/types/status";
import type { CancellationPolicy } from "@/types/vehicle";

// Mirrors pickcar-API domain/Booking.java and domain/PriceSnapshot.java. Every field except
// the dates is server-controlled: the backend fills prices, status and cancellation data.

/** Prices frozen when the booking was made, in cents */
export interface PriceSnapshot {
    dailyPriceCents?: number | null;
    extrasCents?: number | null;
    taxesCents?: number | null;
}

export interface BookingEntity {
    uri?: string;
    /** Plain id: the backend has no PickupPoint entity yet (#1, gap B8) */
    pickupPointId?: number | null;
    /** ISO 8601 instants */
    pickupTime: string;
    returnTime: string;
    status?: BookingStatus;
    /** Rental + extras + taxes */
    totalAmountCents?: number | null;
    /** Held on the card, not part of the total */
    depositAmountCents?: number | null;
    /** Fraction, e.g. 0.21 for 21% */
    taxRate?: number | null;
    cancellationPolicy?: CancellationPolicy | null;
    priceSnapshot?: PriceSnapshot | null;
    paymentIntentId?: string | null;
    /** When a PENDING_PAYMENT booking stops holding the vehicle */
    holdExpiresAt?: string | null;
    createdAt?: string;
    confirmedAt?: string | null;
    cancelledAt?: string | null;
    cancellationReason?: string | null;
    refundAmountCents?: number | null;
    /** Refund if the driver cancelled now; null when the booking can no longer be cancelled */
    refundPreviewCents?: number | null;
}

export type Booking = BookingEntity & Resource;

/** pickcar-API domain/BookingExtra.java: an extra chosen when booking, priced when booked */
export interface BookingExtraEntity {
    uri?: string;
    name: string;
    /** Unit price, in cents */
    priceCents: number;
    quantity: number;
}

export type BookingExtra = BookingExtraEntity & Resource;

/** pickcar-API Payment.Type */
export type PaymentType = "CHARGE" | "DEPOSIT_HOLD" | "REFUND" | "DEPOSIT_RELEASE" | "DEPOSIT_CAPTURE";

/** pickcar-API domain/Payment.java */
export interface PaymentEntity {
    uri?: string;
    amountCents: number;
    type: PaymentType;
    status: PaymentStatus;
    providerTransactionId?: string | null;
    createdAt?: string;
}

export type Payment = PaymentEntity & Resource;
