import type { AuthProvider } from "@/lib/authProvider";
import { getHal, isApiError, mergeHal } from "./halClient";
import { getPage } from "./pagination";
import type { Booking } from "@/types/booking";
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
}
