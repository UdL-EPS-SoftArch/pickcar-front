import { Button } from "@/components/ui/button";
import { BOOKING_ACTION_ISSUES, BOOKING_ACTION_LABELS, type BookingAction } from "@/lib/booking-actions";

/**
 * Only the actions valid for the booking's status. Each one arrives with its own issue
 * (pay #27, cancel #30, check-in #44, check-out #45, incident #46): until then it is disabled.
 */
export function BookingActions({ actions }: { actions: BookingAction[] }) {
    if (actions.length === 0) return null;

    return (
        <section aria-label="Booking actions" data-testid="booking-actions" className="space-y-2">
            {actions.map((action) => (
                <div key={action}>
                    <Button className="w-full" disabled data-action={action}
                            variant={action === "cancel" ? "outline" : "default"}
                            aria-describedby={`action-${action}-note`}>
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
