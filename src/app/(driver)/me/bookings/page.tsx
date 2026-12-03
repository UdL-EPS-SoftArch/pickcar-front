import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "My bookings" };

export default function MyBookingsPage() {
    return <ComingSoon title="My bookings" issue={28} />;
}
