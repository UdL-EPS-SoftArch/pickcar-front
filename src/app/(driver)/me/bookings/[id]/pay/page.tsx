import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, SearchX } from "lucide-react";
import { BookingService } from "@/api/bookingApi";
import { serverAuthProvider } from "@/lib/authProvider";
import { formatDateTime } from "@/lib/dates";
import { priceBreakdownFromBooking } from "@/lib/price";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";
import { PriceBreakdown } from "@/components/price-breakdown";
import { PaymentForm } from "./payment-form";

export const metadata: Metadata = { title: "Pay booking" };

/**
 * Payment step of a PENDING_PAYMENT booking (#27). An EXPIRED booking offers a new search;
 * any other status has nothing to pay and goes back to the booking details.
 */
export default async function PayBookingPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const service = new BookingService(serverAuthProvider);
    const booking = await service.getBooking(id);
    if (!booking) notFound();

    if (booking.status === "EXPIRED") {
        return (
            <EmptyState icon={<SearchX />} title="This booking has expired"
                        description="It was not paid in time, so the car was released. Nothing was charged."
                        action={{ label: "Search again", href: "/search" }} />
        );
    }
    if (booking.status !== "PENDING_PAYMENT") redirect(`/me/bookings/${id}`);

    const vehicle = await service.getVehicle(booking);
    const name = vehicle ? `${vehicle.brand} ${vehicle.model}` : "your car";

    return (
        <div className="mx-auto max-w-xl space-y-6">
            <Link href={`/me/bookings/${id}`} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                <ArrowLeft aria-hidden="true" className="size-4" /> Booking details
            </Link>

            <div>
                <h1 className="font-display text-2xl font-semibold">Pay for {name}</h1>
                <p className="text-sm text-muted-foreground" data-testid="booking-dates">
                    {formatDateTime(booking.pickupTime)} → {formatDateTime(booking.returnTime)}
                </p>
            </div>

            <Card>
                <CardHeader><CardTitle>Price</CardTitle></CardHeader>
                <CardContent><PriceBreakdown {...priceBreakdownFromBooking(booking)} /></CardContent>
            </Card>

            <Card>
                <CardHeader><CardTitle>Payment</CardTitle></CardHeader>
                <CardContent>
                    {/* Plain fields only: a HAL resource cannot be passed to a Client Component */}
                    <PaymentForm bookingId={id}
                                 holdExpiresAt={booking.holdExpiresAt ?? null}
                                 totalAmountCents={booking.totalAmountCents ?? null}
                                 depositAmountCents={booking.depositAmountCents ?? null} />
                </CardContent>
            </Card>
        </div>
    );
}
