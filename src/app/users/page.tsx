import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { UsersService } from "@/api/userApi";
import { isApiError } from "@/api/apiError";
import { pageFromSearchParam, sizeFromSearchParam, type Page } from "@/api/pagination";
import { serverAuthProvider } from "@/lib/authProvider";
import { loginUrl } from "@/lib/access";
import { displayName, getUserId, User } from "@/types/user";
import { StatusBadge } from "@/components/status-badge";
import { Pagination } from "@/components/pagination";
import { EmptyState } from "@/components/empty-state";

export const metadata: Metadata = { title: "Users" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function UsersPage({ searchParams }: Props) {
    const params = await searchParams;
    const request = { page: pageFromSearchParam(params.page), size: sizeFromSearchParam(params.size) };

    let result: Page<User>;
    try {
        result = await new UsersService(serverAuthProvider).getUsers(request);
    } catch (error) {
        // The backend only lists users to logged-in users
        if (isApiError(error) && error.status === 401) redirect(loginUrl("/users"));
        throw error;
    }
    const { items: users, page } = result;

    return (
        <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
            <h1 className="mb-6 font-display text-2xl font-semibold">Users</h1>

            {users.length === 0 ? (
                page.number > 0 && page.totalElements > 0 ? (
                    <EmptyState title="This page is empty"
                                description="The list is shorter now than when this link was made."
                                action={{ label: "Go to the first page", href: "/users" }} />
                ) : (
                    <EmptyState title="No users yet" description="Users appear here once they register." />
                )
            ) : (
                <ul className="w-full space-y-3">
                    {users.map((user) => (
                        <li key={user.uri ?? user.email} className="rounded-lg border bg-card p-4 shadow-sm">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <Link className="font-medium" href={`/users/${getUserId(user)}`}>{displayName(user)}</Link>
                                <StatusBadge kind="user" value={user.status} />
                            </div>
                            <p className="text-sm text-muted-foreground">{user.email} · {user.role}</p>
                        </li>
                    ))}
                </ul>
            )}

            <Pagination page={page} pathname="/users" searchParams={params} />
        </main>
    );
}
