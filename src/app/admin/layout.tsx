import { requireRole } from "@/lib/guard";

// Admin area: dashboard, verification queues, incidents, audit
export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    await requireRole("ADMIN");
    return <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">{children}</main>;
}
