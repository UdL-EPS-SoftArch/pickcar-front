import type { AuthProvider } from "@/lib/authProvider";
import { getPage, type Page } from "./pagination";
import type { Vehicle } from "@/types/vehicle";

/** Query of GET /vehicles/search/findAvailable. Values go to the backend as they are */
export type VehicleSearch = {
    /** ISO 8601 with offset */
    pickupTime?: string;
    returnTime?: string;
    pickupPointId?: string;
    transmission?: string;
    category?: string;
    maxDailyPriceCents?: string;
    /** Zero-based */
    page?: number;
    size?: number;
};

export class VehicleService {
    constructor(private authProvider: AuthProvider) {
    }

    /**
     * Available vehicles: ACTIVE, of an APPROVED company, without an overlapping booking.
     * Invalid values (e.g. a malformed date) come back as a 400 ApiError.
     */
    async search({ page, size, ...filters }: VehicleSearch): Promise<Page<Vehicle>> {
        const params = new URLSearchParams();
        for (const [key, value] of Object.entries(filters)) {
            if (value !== undefined && value !== "") params.set(key, value);
        }
        return getPage<Vehicle>(`/vehicles/search/findAvailable?${params}`, "vehicles", { page, size }, this.authProvider);
    }
}
