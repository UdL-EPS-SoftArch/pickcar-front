import type { Page } from "@/api/pagination";
import type { Booking } from "@/types/booking";
import type { BookingStatus } from "@/types/status";

// Tabs of /me/bookings. Every booking status belongs to exactly one tab.

export type BookingTabKey = "upcoming" | "active" | "past" | "cancelled";

export type BookingTab = {
    key: BookingTabKey;
    label: string;
    statuses: readonly BookingStatus[];
    /** Soonest first for what is ahead, latest first for history */
    order: "asc" | "desc";
    empty: { title: string; description: string };
};

export const BOOKING_TABS: readonly BookingTab[] = [
    {
        key: "upcoming", label: "Upcoming", statuses: ["PENDING_PAYMENT", "CONFIRMED"], order: "asc",
        empty: { title: "No upcoming bookings", description: "Search for a car and book it: it will show up here." },
    },
    {
        key: "active", label: "Active", statuses: ["ACTIVE"], order: "asc",
        empty: { title: "No active rentals", description: "A booking moves here when you pick up the car." },
    },
    {
        key: "past", label: "Past", statuses: ["COMPLETED"], order: "desc",
        empty: { title: "No past bookings", description: "Rentals you have returned will show up here." },
    },
    {
        // EXPIRED: the payment hold ran out, so the booking never happened
        key: "cancelled", label: "Cancelled", statuses: ["CANCELLED", "EXPIRED"], order: "desc",
        empty: { title: "No cancelled bookings", description: "Cancelled bookings and unpaid ones that expired show up here." },
    },
];

const DEFAULT_TAB = BOOKING_TABS[0];

/** `?tab=` from the URL; anything unknown means the first tab */
export function tabFromSearchParam(value: string | string[] | undefined): BookingTab {
    const key = Array.isArray(value) ? value[0] : value;
    return BOOKING_TABS.find((tab) => tab.key === key) ?? DEFAULT_TAB;
}

/** Tab of a status, or null for a status the frontend does not know */
export function tabOfStatus(status: string | null | undefined): BookingTab | null {
    return BOOKING_TABS.find((tab) => (tab.statuses as readonly string[]).includes(status ?? "")) ?? null;
}

const pickupMillis = (booking: Pick<Booking, "pickupTime">) => {
    const millis = Date.parse(booking.pickupTime);
    return Number.isNaN(millis) ? 0 : millis;
};

/** The bookings of one tab, sorted by pickup time in the tab's order */
export function bookingsInTab<T extends Pick<Booking, "status" | "pickupTime">>(bookings: T[], tab: BookingTab): T[] {
    const direction = tab.order === "asc" ? 1 : -1;
    return bookings
        .filter((booking) => tabOfStatus(booking.status)?.key === tab.key)
        .sort((a, b) => direction * (pickupMillis(a) - pickupMillis(b)));
}

/** How many bookings each tab has */
export function countByTab(bookings: Pick<Booking, "status">[]): Record<BookingTabKey, number> {
    const counts: Record<BookingTabKey, number> = { upcoming: 0, active: 0, past: 0, cancelled: 0 };
    for (const booking of bookings) {
        const tab = tabOfStatus(booking.status);
        if (tab) counts[tab.key]++;
    }
    return counts;
}

/**
 * One page of a list that is already in memory, with the same page block as the backend.
 * A page past the end gives the last page, so an old link never shows an empty list.
 */
export function pageOf<T>(items: T[], pageIndex: number, size: number): Page<T> {
    const totalPages = Math.ceil(items.length / size);
    const number = Math.min(Math.max(0, pageIndex), Math.max(0, totalPages - 1));
    return {
        items: items.slice(number * size, (number + 1) * size) as Page<T>["items"],
        page: { number, size, totalElements: items.length, totalPages },
    };
}
