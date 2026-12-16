import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarRange, Clock, MapPin, ShieldCheck } from "lucide-react";
import { BookingService } from "@/api/bookingApi";
import { serverAuthProvider } from "@/lib/authProvider";
import { bookingActions, depositState, DEPOSIT_STATE_LABELS, PAYMENT_TYPE_LABELS } from "@/lib/booking-actions";
import { formatDateTime } from "@/lib/dates";
import { priceBreakdownFromBooking } from "@/lib/price";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HoldCountdown } from "@/components/hold-countdown";
import { Money } from "@/components/money";
import { PriceBreakdown } from "@/components/price-breakdown";
import { StatusBadge } from "@/components/status-badge";
import { titleCase } from "@/types/vehicle";
import { BookingActions } from "./booking-actions";

export const metadata: Metadata = { title: "Booking details" };

export default async function BookingDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const service = new BookingService(serverAuthProvider);
    const booking = await service.getBooking(id);
    if (!booking) notFound();

    const [vehicle, extras, payments] = await Promise.all([
        service.getVehicle(booking),
        service.getExtras(booking),
        service.getPayments(booking),
    ]);
    const name = vehicle ? `${vehicle.brand} ${vehicle.model}` : "Vehicle";
    const deposit = depositState(payments);
    // A cancelled or expired booking that never held a deposit has nothing to say about it
    const showDeposit = deposit !== "none" || (booking.status !== "CANCELLED" && booking.status !== "EXPIRED");

    return (
        <div className="space-y-6">
            <Link href="/me/bookings" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                <ArrowLeft aria-hidden="true" className="size-4" /> My bookings
            </Link>

            <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-display text-2xl font-semibold">{name}</h1>
                {vehicle?.plate && <span className="text-muted-foreground">{vehicle.plate}</span>}
                {booking.status && <StatusBadge kind="booking" value={booking.status} />}
                <span className="text-sm text-muted-foreground">Booking #{id}</span>
            </div>

            {booking.status === "PENDING_PAYMENT" && booking.holdExpiresAt && (
                <p role="status" data-testid="hold-notice" className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                    <Clock aria-hidden="true" className="size-4 shrink-0" />
                    <span>The car is held for you until {formatDateTime(booking.holdExpiresAt)} (<HoldCountdown holdExpiresAt={booking.holdExpiresAt} /> left). Pay before then to confirm the booking.</span>
                </p>
            )}

            {booking.status === "CANCELLED" && (
                <div data-testid="cancellation" className="space-y-1 rounded-xl border bg-muted/50 p-4 text-sm">
                    <p className="font-semibold">Cancelled {booking.cancelledAt ? `on ${formatDateTime(booking.cancelledAt)}` : ""}</p>
                    {booking.cancellationReason && <p>Reason: {booking.cancellationReason}</p>}
                    {booking.refundAmountCents != null && <p>Refund: <Money cents={booking.refundAmountCents} /></p>}
                </div>
            )}

            <div className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
                {/* Price and actions first on a phone, in the right column on a wide screen */}
                <div className="space-y-6 lg:col-start-2 lg:row-start-1">
                    <Card>
                        <CardHeader><CardTitle>Price</CardTitle></CardHeader>
                        <CardContent><PriceBreakdown {...priceBreakdownFromBooking(booking)} /></CardContent>
                    </Card>
                    {/* Plain fields only: a HAL resource cannot be passed to a Client Component */}
                    <BookingActions actions={bookingActions(booking)} bookingId={id} booking={{
                        status: booking.status,
                        refundPreviewCents: booking.refundPreviewCents ?? null,
                        cancellationPolicy: booking.cancellationPolicy ?? null,
                    }} />
                </div>

                <div className="space-y-6 lg:col-start-1 lg:row-start-1">
                    <Card>
                        <CardHeader><CardTitle>Trip</CardTitle></CardHeader>
                        <CardContent className="space-y-2 text-sm">
                            <p className="flex items-center gap-2">
                                <CalendarRange aria-hidden="true" className="size-4 text-muted-foreground" />
                                <span data-testid="booking-dates">{formatDateTime(booking.pickupTime)} → {formatDateTime(booking.returnTime)}</span>
                            </p>
                            {/* Only an id until the backend has pickup points (#1, gap B8) */}
                            {booking.pickupPointId != null && (
                                <p className="flex items-center gap-2">
                                    <MapPin aria-hidden="true" className="size-4 text-muted-foreground" />
                                    Pickup and return at pickup point #{booking.pickupPointId}
                                </p>
                            )}
                            {booking.cancellationPolicy && (
                                <p className="flex items-center gap-2">
                                    <ShieldCheck aria-hidden="true" className="size-4 text-muted-foreground" />
                                    {titleCase(booking.cancellationPolicy)} cancellation policy
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    {extras.length > 0 && (
                        <Card>
                            <CardHeader><CardTitle>Extras</CardTitle></CardHeader>
                            <CardContent>
                                <ul className="space-y-1 text-sm" data-testid="booking-extras">
                                    {extras.map((extra) => (
                                        <li key={extra.uri ?? extra.name} className="flex justify-between gap-4">
                                            <span>{extra.name}{extra.quantity > 1 && <span className="text-muted-foreground"> × {extra.quantity}</span>}</span>
                                            <span><Money cents={extra.priceCents} />{extra.quantity > 1 && <span className="text-muted-foreground"> each</span>}</span>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    )}

                    <Card>
                        <CardHeader><CardTitle>Payments</CardTitle></CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            {showDeposit && (
                                <p data-testid="deposit-state">Deposit: <span className="font-medium">{DEPOSIT_STATE_LABELS[deposit]}</span></p>
                            )}
                            {payments.length === 0 ? (
                                <p className="text-muted-foreground">No payments yet.</p>
                            ) : (
                                <ul className="divide-y" data-testid="booking-payments">
                                    {payments.map((payment, index) => (
                                        <li key={payment.uri ?? index} className="flex flex-wrap items-center justify-between gap-2 py-2">
                                            <div>
                                                <p>{PAYMENT_TYPE_LABELS[payment.type] ?? titleCase(payment.type)}</p>
                                                {payment.createdAt && <p className="text-xs text-muted-foreground">{formatDateTime(payment.createdAt)}</p>}
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <StatusBadge kind="payment" value={payment.status} />
                                                <Money cents={payment.amountCents} />
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
