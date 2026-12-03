// Driver area: search, vehicle details, booking and /me pages
// Role check comes in #7; until then the backend is what enforces access
export default function DriverLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">{children}</main>;
}
