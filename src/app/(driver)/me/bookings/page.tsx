import type { Metadata } from "next";
import Link from "next/link";
import { BookingService } from "@/api/bookingApi";
import { pageFromSearchParam, sizeFromSearchParam } from "@/api/pagination";
import { serverAuthProvider } from "@/lib/authProvider";
import { BOOKING_TABS, bookingsInTab, countByTab, pageOf, tabFromSearchParam } from "@/lib/bookings";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/empty-state";
import { Pagination } from "@/components/pagination";
import { BookingRow } from "./booking-row";

export const metadata: Metadata = { title: "My bookings" };

type SearchParams = Record<string, string | string[] | undefined>;

const PAGE_SIZE = 10;

export default async function MyBookingsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
    const params = await searchParams;
    const tab = tabFromSearchParam(params.tab);
    const service = new BookingService(serverAuthProvider);

    const bookings = await service.getMyBookings();
    const counts = countByTab(bookings);
    const result = pageOf(bookingsInTab(bookings, tab), pageFromSearchParam(params.page), sizeFromSearchParam(params.size, PAGE_SIZE));
    // Only the rows on this page, at most PAGE_SIZE requests in parallel
    const vehicles = await Promise.all(result.items.map((booking) => service.getVehicle(booking)));

    return (
        <div className="space-y-6">
            <h1 className="font-display text-2xl font-semibold">My bookings</h1>

            <nav aria-label="Booking groups" className="-mx-1 overflow-x-auto">
                <ul className="flex gap-1 border-b px-1">
                    {BOOKING_TABS.map((item) => {
                        const current = item.key === tab.key;
                        return (
                            <li key={item.key}>
                                <Link href={item.key === BOOKING_TABS[0].key ? "/me/bookings" : `/me/bookings?tab=${item.key}`}
                                      aria-current={current ? "page" : undefined}
                                      data-testid={`booking-tab-${item.key}`}
                                      className={cn("-mb-px flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium transition-colors",
                                          current ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}>
                                    {item.label}
                                    <span className="rounded-full bg-muted px-2 text-xs tabular-nums" aria-label={`${counts[item.key]} bookings`}>
                                        {counts[item.key]}
                                    </span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            <section aria-label={`${tab.label} bookings`} className="space-y-4">
                {result.items.length === 0 ? (
                    <EmptyState title={tab.empty.title} description={tab.empty.description}
                                action={tab.key === "upcoming" ? { label: "Search cars", href: "/search" } : undefined} />
                ) : (
                    <>
                        <ul className="space-y-3">
                            {result.items.map((booking, index) => (
                                <BookingRow key={booking.uri ?? index} booking={booking} vehicle={vehicles[index]} />
                            ))}
                        </ul>
                        <Pagination page={result.page} pathname="/me/bookings" searchParams={params} />
                    </>
                )}
            </section>
        </div>
    );
}
