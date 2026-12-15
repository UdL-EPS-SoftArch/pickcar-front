import Link from "next/link";
import { CalendarRange, Car, ChevronRight, MapPin } from "lucide-react";
import { Money } from "@/components/money";
import { StatusBadge } from "@/components/status-badge";
import { formatDateTime } from "@/lib/dates";
import { idFromUri } from "@/lib/hal";
import type { Booking } from "@/types/booking";
import type { Vehicle } from "@/types/vehicle";

/** One booking of /me/bookings: vehicle, dates, pickup point, total and status */
export function BookingRow({ booking, vehicle }: { booking: Booking; vehicle: Vehicle | null }) {
    const id = idFromUri(booking.uri);
    const name = vehicle ? `${vehicle.brand} ${vehicle.model}` : "Vehicle";

    return (
        <li data-testid="booking-row" className="rounded-xl border bg-card shadow-sm">
            <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                <span aria-hidden="true" className="hidden size-12 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground sm:flex">
                    <Car className="size-6" />
                </span>
                <div className="flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-base font-semibold">{name}</h2>
                        {vehicle?.plate && <span className="text-sm text-muted-foreground">{vehicle.plate}</span>}
                        {booking.status && <StatusBadge kind="booking" value={booking.status} />}
                    </div>
                    <p className="flex items-center gap-1.5 text-sm">
                        <CalendarRange aria-hidden="true" className="size-4 text-muted-foreground" />
                        <span>{formatDateTime(booking.pickupTime)} → {formatDateTime(booking.returnTime)}</span>
                    </p>
                    {/* Only an id until the backend has pickup points (#1, gap B8) */}
                    {booking.pickupPointId != null && (
                        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <MapPin aria-hidden="true" className="size-4" />
                            <span>Pickup point #{booking.pickupPointId}</span>
                        </p>
                    )}
                </div>
                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <Money cents={booking.totalAmountCents} className="font-semibold" />
                    {id && (
                        <Link href={`/me/bookings/${id}`} className="flex items-center text-sm font-medium text-primary hover:underline">
                            View details<span className="sr-only"> of the {name} booking</span>
                            <ChevronRight aria-hidden="true" className="size-4" />
                        </Link>
                    )}
                </div>
            </div>
        </li>
    );
}
