import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BOOKING_ACTION_ISSUES, BOOKING_ACTION_LABELS, type BookingAction } from "@/lib/booking-actions";
import type { BookingEntity } from "@/types/booking";
import { CancelBookingDialog } from "./cancel-booking-dialog";

type Props = {
    actions: BookingAction[];
    bookingId: string;
    booking: Pick<BookingEntity, "status" | "refundPreviewCents" | "cancellationPolicy">;
};

/**
 * Only the actions valid for the booking's status. Pay (#27) and cancel (#30) work; the others
 * arrive with their own issues (check-in #44, check-out #45, incident #46) and stay disabled.
 */
export function BookingActions({ actions, bookingId, booking }: Props) {
    if (actions.length === 0) return null;

    return (
        <section aria-label="Booking actions" data-testid="booking-actions" className="space-y-2">
            {actions.map((action) => action === "pay" ? (
                <Button key={action} asChild className="w-full" data-action={action}>
                    <Link href={`/me/bookings/${bookingId}/pay`}>{BOOKING_ACTION_LABELS[action]}</Link>
                </Button>
            ) : action === "cancel" ? (
                <CancelBookingDialog key={action} bookingId={bookingId} booking={booking} />
            ) : (
                <div key={action}>
                    <Button className="w-full" disabled data-action={action} aria-describedby={`action-${action}-note`}>
                        {BOOKING_ACTION_LABELS[action]}
                    </Button>
                    <p id={`action-${action}-note`} className="mt-1 text-center text-xs text-muted-foreground">
                        Coming soon (#{BOOKING_ACTION_ISSUES[action]})
                    </p>
                </div>
            ))}
        </section>
    );
}
