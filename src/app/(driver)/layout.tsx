import { requireRole } from "@/lib/guard";

// Driver area: search, vehicle details, booking and /me pages
export default async function DriverLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    await requireRole("DRIVER");
    return <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">{children}</main>;
}
