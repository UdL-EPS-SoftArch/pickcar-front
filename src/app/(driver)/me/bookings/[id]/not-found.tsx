import { SearchX } from "lucide-react";
import { EmptyState } from "@/components/empty-state";

/** Unknown id, or another driver's booking: the backend answers 404 for both */
export default function BookingNotFound() {
    return (
        <EmptyState icon={<SearchX />} title="Booking not found"
                    description="It does not exist or it belongs to another account."
                    action={{ label: "My bookings", href: "/me/bookings" }} />
    );
}
