import type { Resource } from "halfred";
import type { VehicleStatus } from "@/types/status";

export type CancellationPolicy = "FLEXIBLE" | "STRICT";

// Mirrors pickcar-API domain/Vehicle.java. category and transmission are free text in the
// backend (compared ignoring case); these are the values the UI offers.
export const TRANSMISSIONS = ["MANUAL", "AUTOMATIC"] as const;
export const CATEGORIES = ["COMPACT", "SEDAN", "SUV", "VAN"] as const;

export interface VehicleEntity {
    uri?: string;
    plate: string;
    brand: string;
    model: string;
    year?: number | null;
    category?: string | null;
    transmission?: string | null;
    fuelType?: string | null;
    seats?: number | null;
    dailyPriceCents: number;
    depositCents?: number | null;
    cancellationPolicy?: CancellationPolicy;
    /** Read-only, changed by admins */
    status?: VehicleStatus;
    /** JSON array of photo URLs stored as a string (backend has no JSON column type) */
    photos?: string | null;
    /** JSON stored as a string */
    extras?: string | null;
    /** Plain id: the backend has no PickupPoint entity yet (#1, gap B8) */
    pickupPointId?: number | null;
    createdAt?: string;
}

export type Vehicle = VehicleEntity & Resource;

/** First photo URL, or null. `photos` is a JSON array in a string; anything else is ignored */
export function firstPhoto(vehicle: Pick<VehicleEntity, "photos">): string | null {
    if (!vehicle.photos) return null;
    try {
        const photos: unknown = JSON.parse(vehicle.photos);
        const first = Array.isArray(photos) ? photos[0] : null;
        return typeof first === "string" && /^https?:\/\//.test(first) ? first : null;
    } catch {
        return null;
    }
}

/** "MANUAL" -> "Manual" */
export function titleCase(value: string | null | undefined): string {
    if (!value) return "";
    const text = value.toLowerCase().replace(/_/g, " ");
    return text.charAt(0).toUpperCase() + text.slice(1);
}
