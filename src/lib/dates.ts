// Pickup/return dates. Inputs hold the user's local time ("YYYY-MM-DDTHH:mm", what
// <input type="datetime-local"> uses); the backend gets ISO 8601 with the UTC offset.

/** Same text as pickcar-API VehicleSearchService.feature, so both sides show the same errors */
export const DATE_RANGE_ERRORS = {
    pickupRequired: "Pickup date is required",
    returnRequired: "Return date is required",
    pickupInPast: "Pickup time cannot be in the past",
    returnBeforePickup: "Return time must be after pickup time",
} as const;

const pad = (n: number) => String(n).padStart(2, "0");

/** Date -> "YYYY-MM-DDTHH:mm" in local time, the value format of datetime-local inputs */
export function toLocalInputValue(date: Date): string {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Parses a datetime-local value as local time, or null if it is not one */
export function parseLocalInputValue(value: string | null | undefined): Date | null {
    if (!value || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
    const date = new Date(value); // no offset in the text, so JavaScript reads it as local time
    return Number.isNaN(date.getTime()) ? null : date;
}

/** "2026-12-10T10:00" -> "2026-12-10T10:00:00+01:00": the time the user picked, with its offset */
export function toZonedIso(localValue: string): string {
    const date = parseLocalInputValue(localValue);
    if (!date) throw new Error(`Not a local date and time: ${localValue}`);
    const offsetMinutes = -date.getTimezoneOffset();
    const sign = offsetMinutes >= 0 ? "+" : "-";
    const abs = Math.abs(offsetMinutes);
    return `${localValue}:00${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

/** Earliest pickup the inputs offer: the current minute */
export function minPickupValue(now: Date = new Date()): string {
    return toLocalInputValue(now);
}

/**
 * Pickup not in the past and return after pickup (backend rules, pickcar-API #54).
 * Returns the error of each field, or an empty object when the range is valid.
 */
export function dateRangeErrors(pickup: string, dropoff: string, now: Date = new Date()): { pickup?: string; dropoff?: string } {
    const errors: { pickup?: string; dropoff?: string } = {};
    const start = parseLocalInputValue(pickup);
    const end = parseLocalInputValue(dropoff);

    if (!start) errors.pickup = DATE_RANGE_ERRORS.pickupRequired;
    // Compare by minute: the input cannot hold seconds, so "now" is still a valid pickup
    else if (start.getTime() < Math.floor(now.getTime() / 60_000) * 60_000) errors.pickup = DATE_RANGE_ERRORS.pickupInPast;

    if (!end) errors.dropoff = DATE_RANGE_ERRORS.returnRequired;
    else if (start && end.getTime() <= start.getTime()) errors.dropoff = DATE_RANGE_ERRORS.returnBeforePickup;

    return errors;
}

// English UI until #50 decides the language
const dateTimeFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

/** ISO 8601 instant -> "10 Dec 2026, 10:00" in local time. Text that is not a date is returned as it is */
export function formatDateTime(iso: string | null | undefined): string {
    if (!iso) return "—";
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? iso : dateTimeFormat.format(date);
}
