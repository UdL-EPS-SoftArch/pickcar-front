import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Company bookings" };

export default function CompanyBookingsPage() {
    return <ComingSoon title="Company bookings" issue={35} />;
}
