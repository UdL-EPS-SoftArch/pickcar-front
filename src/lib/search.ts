import { toLocalInputValue, toZonedIso } from "./dates";
import { parseEurosToCents } from "./money";
import type { SearchValues } from "./validation/search";

type SearchParams = Record<string, string | string[] | undefined>;

/** First value of a search param */
export function param(params: SearchParams, key: string): string | undefined {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
}

/**
 * /search URL for the form values. Every filter lives in the URL, so results can be
 * refreshed, shared and paged: location, start/end (ISO with offset), transmission,
 * category and maxDailyPriceCents.
 */
export function searchHref(values: SearchValues): string {
    const params = new URLSearchParams({
        location: values.location.trim(),
        start: toZonedIso(values.pickup),
        end: toZonedIso(values.dropoff),
    });
    if (values.transmission) params.set("transmission", values.transmission);
    if (values.category) params.set("category", values.category);
    const cents = values.maxPrice?.trim() ? parseEurosToCents(values.maxPrice) : null;
    if (cents !== null) params.set("maxDailyPriceCents", String(cents));
    return `/search?${params}`;
}

/** ISO date from the URL -> datetime-local value, or "" if it is not a date */
function toInput(iso: string | undefined): string {
    if (!iso) return "";
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? "" : toLocalInputValue(date);
}

/** 4550 -> "45,50", 4500 -> "45": what the price input shows (display only, never sent) */
function centsToInput(cents: string | undefined): string {
    const n = Number(cents);
    if (!cents || !Number.isInteger(n) || n < 0) return "";
    const euros = Math.floor(n / 100);
    const rest = n % 100;
    return rest ? `${euros},${String(rest).padStart(2, "0")}` : String(euros);
}

/** Form values for the filters, read back from the URL */
export function searchFormValues(params: SearchParams): SearchValues {
    return {
        location: param(params, "location") ?? "",
        pickup: toInput(param(params, "start")),
        dropoff: toInput(param(params, "end")),
        transmission: param(params, "transmission") ?? "",
        category: param(params, "category") ?? "",
        maxPrice: centsToInput(param(params, "maxDailyPriceCents")),
    };
}
