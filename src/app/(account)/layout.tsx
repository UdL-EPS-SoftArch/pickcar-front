import { requireRole } from "@/lib/guard";

// Pages for every logged-in user, whatever the role (account settings)
export default async function AccountLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    await requireRole("ANY");
    return <main className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6">{children}</main>;
}
