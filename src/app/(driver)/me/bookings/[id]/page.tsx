import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Booking details" };

export default function BookingDetailsPage() {
    return <ComingSoon title="Booking details" issue={29} />;
}
