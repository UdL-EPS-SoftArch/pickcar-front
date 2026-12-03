import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Admin dashboard" };

export default function AdminDashboardPage() {
    return <ComingSoon title="Admin dashboard" issue={38} />;
}
