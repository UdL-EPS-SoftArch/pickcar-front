// Company area (COMPANY_STAFF): fleet, pickup points, bookings, incidents, staff
// Role check comes in #7; until then the backend is what enforces access
export default function CompanyLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">{children}</main>;
}
