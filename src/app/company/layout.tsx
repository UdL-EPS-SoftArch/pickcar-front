import { requireRole } from "@/lib/guard";

// Company area: fleet, pickup points, bookings, incidents, staff
export default async function CompanyLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    await requireRole("COMPANY_STAFF");
    return <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">{children}</main>;
}
