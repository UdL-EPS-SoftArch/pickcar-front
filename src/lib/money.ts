// The backend stores every amount in integer cents (dailyPriceCents, totalCents, depositCents…).
// Never turn them into euros with floats before sending them back: parse inputs to cents here.

// Locale and currency are fixed until #50 decides the UI language
const formatter = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });

/** 1250 -> "12,50 €". Missing amounts show `fallback` */
export function formatCents(cents: number | null | undefined, fallback = "—"): string {
    if (cents === null || cents === undefined || !Number.isFinite(cents)) return fallback;
    return formatter.format(Math.trunc(cents) / 100);
}

/**
 * Turns what the user typed into integer cents, without floating point:
 * "12,50" -> 1250, "12.5" -> 1250, "1.234,56" -> 123456, "€ 7" -> 700.
 * Returns null for anything that is not an amount with at most 2 decimals, or that is negative.
 */
export function parseEurosToCents(input: string): number | null {
    const text = input.replace(/[€\s ]/g, "");
    // Optional thousands separators (dot), then an optional decimal part with comma or dot
    const match = /^(\d{1,3}(?:\.\d{3})+|\d+)(?:[,.](\d{1,2}))?$/.exec(text);
    if (!match) return null;
    const euros = Number(match[1].replace(/\./g, ""));
    const cents = Number((match[2] ?? "").padEnd(2, "0"));
    const total = euros * 100 + cents;
    return Number.isSafeInteger(total) ? total : null;
}
