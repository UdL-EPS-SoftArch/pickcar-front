import type { AuthProvider } from "@/lib/authProvider";
import { getHal, isApiError, mergeHal, patchHal, postHal } from "./halClient";
import { getPage } from "./pagination";
import type { Booking, BookingExtra, Payment } from "@/types/booking";
import type { Vehicle } from "@/types/vehicle";

/** Page size used to read every booking of the driver */
const READ_ALL_PAGE_SIZE = 100;
/** Safety limit: 1000 bookings is far more than one driver makes */
const READ_ALL_MAX_PAGES = 10;

export class BookingService {
    constructor(private authProvider: AuthProvider) {
    }

    /**
     * Every booking the caller can see. The backend filters GET /bookings by owner, so a
     * driver only gets their own. The tabs of /me/bookings mix statuses and the backend can
     * only search one status at a time, so the whole list is read and grouped here.
     */
    async getMyBookings(): Promise<Booking[]> {
        const bookings: Booking[] = [];
        for (let page = 0; page < READ_ALL_MAX_PAGES; page++) {
            const result = await getPage<Booking>("/bookings", "bookings", { page, size: READ_ALL_PAGE_SIZE }, this.authProvider);
            bookings.push(...result.items);
            if (page + 1 >= result.page.totalPages) break;
        }
        return bookings;
    }

    /**
     * The booked vehicle, read through the booking (GET /bookings/{id}/vehicle): a driver
     * gets 404 from /vehicles/{id}, which only the company and admins can read.
     * Null when the booking has no vehicle or it cannot be read.
     */
    async getVehicle(booking: Pick<Booking, "uri">): Promise<Vehicle | null> {
        if (!booking.uri) return null;
        try {
            return mergeHal<Vehicle>(await getHal(`${booking.uri}/vehicle`, this.authProvider));
        } catch (error) {
            if (isApiError(error) && (error.status === 404 || error.status === 403)) return null;
            throw error;
        }
    }

    /**
     * One booking by its numeric id, or null if it does not exist. The backend answers 404
     * for another driver's booking too, so a driver cannot tell whether it exists.
     */
    async getBooking(id: string): Promise<Booking | null> {
        if (!/^\d+$/.test(id)) return null;
        try {
            return mergeHal<Booking>(await getHal(`/bookings/${id}`, this.authProvider));
        } catch (error) {
            if (isApiError(error) && (error.status === 404 || error.status === 403)) return null;
            throw error;
        }
    }

    /**
     * Cancels the booking as its driver (PATCH status CANCELLED). The backend records the
     * refund by the booking's policy, refunds the charge and releases the deposit. Sending it
     * again for a booking that is already cancelled changes nothing (pickcar-API #97).
     * A booking that can no longer be cancelled answers 400 "Invalid status transition: …".
     */
    async cancelBooking(id: string): Promise<Booking> {
        return mergeHal<Booking>(await patchHal(`/bookings/${encodeURIComponent(id)}`, { status: "CANCELLED" }, this.authProvider));
    }

    /**
     * Pays a PENDING_PAYMENT booking: charges its total, holds its deposit and confirms it.
     * Proposed endpoint, not in pickcar-API yet (#1, gap B13): PaymentService and
     * BookingService.confirmBooking exist but are not exposed over REST.
     * The same idempotencyKey never charges twice (pickcar-API #72): send a new key for each
     * attempt, and the same key only to retry an attempt whose answer was lost.
     */
    async payBooking(id: string, paymentMethodId: string, idempotencyKey: string): Promise<Booking> {
        return mergeHal<Booking>(await postHal(`/bookings/${encodeURIComponent(id)}/payment`, { paymentMethodId, idempotencyKey }, this.authProvider));
    }

    /** Extras chosen for the booking, with the unit price frozen when it was made */
    async getExtras(booking: Pick<Booking, "uri">): Promise<BookingExtra[]> {
        if (!booking.uri) return [];
        const query = new URLSearchParams({ booking: booking.uri });
        const result = await getPage<BookingExtra>(`/bookingExtras/search/findByBooking?${query}`, "bookingExtras", { size: 100 }, this.authProvider);
        return result.items;
    }

    /** Charges, deposit movements and refunds of the booking, oldest first */
    async getPayments(booking: Pick<Booking, "uri">): Promise<Payment[]> {
        if (!booking.uri) return [];
        const query = new URLSearchParams({ booking: booking.uri });
        const result = await getPage<Payment>(`/payments/search/findByBooking?${query}`, "payments", { size: 100, sort: "createdAt,asc" }, this.authProvider);
        return result.items;
    }
}
