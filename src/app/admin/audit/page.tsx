import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ScrollText, SearchX } from "lucide-react";
import { AuditLogService } from "@/api/auditApi";
import { UsersService } from "@/api/userApi";
import { DEFAULT_PAGE_SIZE, pageFromSearchParam } from "@/api/pagination";
import { serverAuthProvider } from "@/lib/authProvider";
import {
    AUDIT_ACTIONS,
    AUDIT_ENTITY_TYPES,
    AUDIT_FILTER_KEYS,
    auditEntityHref,
    auditFiltersError,
    auditFiltersFromParams,
    auditHref,
    auditQuery,
    hasAuditFilters,
    matchesAuditFilters,
    pageOfList,
} from "@/lib/audit";
import { formatDateTime } from "@/lib/dates";
import { EmptyState } from "@/components/empty-state";
import { Pagination } from "@/components/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { displayName, getUserId, type User } from "@/types/user";
import type { AuditLog } from "@/types/audit";
import { titleCase } from "@/types/vehicle";

export const metadata: Metadata = { title: "Audit log" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const USERS_PAGE_SIZE = 100;
const USERS_MAX_PAGES = 10;

/** Every user, for the actor filter (an admin can list them all) */
async function allUsers(): Promise<User[]> {
    const service = new UsersService(serverAuthProvider);
    const users: User[] = [];
    for (let page = 0; page < USERS_MAX_PAGES; page++) {
        const result = await service.getUsers({ page, size: USERS_PAGE_SIZE });
        users.push(...result.items);
        if (page + 1 >= result.page.totalPages) break;
    }
    return users.sort((a, b) => a.email.localeCompare(b.email));
}

const selectClass = "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none";

/**
 * Audit log for admins (#42): newest first, with filters in the URL. With no filter, or only
 * one the backend can search (actor or action), the backend pages it. Otherwise the newest
 * 1000 entries of that search are filtered and paged here.
 */
export default async function AuditLogPage({ searchParams }: Props) {
    const params = await searchParams;
    const filters = auditFiltersFromParams(params);
    // The GET form also sends the empty fields: keep only the filters that are set and valid
    if (AUDIT_FILTER_KEYS.some((key) => key in params && !filters[key])) redirect(auditHref(filters));
    const error = auditFiltersError(filters);
    const pageIndex = pageFromSearchParam(params.page);
    const service = new AuditLogService(serverAuthProvider);

    const { path, rest } = auditQuery(filters);
    const filterHere = hasAuditFilters(rest);

    const [users, result] = await Promise.all([
        allUsers(),
        error ? Promise.resolve(null) : filterHere
            ? service.getAllEntries(path).then(({ items, capped }) => ({
                ...pageOfList(items.filter((entry) => matchesAuditFilters(entry, rest)), pageIndex, DEFAULT_PAGE_SIZE),
                capped,
            }))
            : service.getEntries(path, { page: pageIndex, size: DEFAULT_PAGE_SIZE }).then((page) => ({ ...page, capped: false })),
    ]);
    const entries: AuditLog[] = result?.items ?? [];
    const actors = await Promise.all(entries.map((entry) => service.getActor(entry)));

    // The pagination links keep the valid filters only; a new filter starts on the first page
    const paginationParams = Object.fromEntries(Object.entries(filters));

    return (
        <div className="space-y-6">
            <div>
                <h1 className="font-display text-2xl font-semibold">Audit log</h1>
                <p className="text-sm text-muted-foreground">Changes made by admins, cancellations and denied access, newest first.</p>
            </div>

            <form method="get" action="/admin/audit" aria-label="Filter the audit log"
                  className="grid gap-4 rounded-xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-[repeat(5,minmax(0,1fr))_auto] lg:items-end">
                <div className="space-y-1.5">
                    <Label htmlFor="actor">Actor</Label>
                    <select id="actor" name="actor" defaultValue={filters.actor ?? ""} className={selectClass}>
                        <option value="">Anyone</option>
                        {users.map((user) => {
                            const id = getUserId(user);
                            return id && <option key={id} value={id}>{user.email}</option>;
                        })}
                    </select>
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor="action">Action</Label>
                    <select id="action" name="action" defaultValue={filters.action ?? ""} className={selectClass}>
                        <option value="">Any action</option>
                        {AUDIT_ACTIONS.map((action) => <option key={action} value={action}>{titleCase(action)}</option>)}
                    </select>
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor="entityType">Entity type</Label>
                    <select id="entityType" name="entityType" defaultValue={filters.entityType ?? ""} className={selectClass}>
                        <option value="">Any type</option>
                        {AUDIT_ENTITY_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
                    </select>
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor="from">From</Label>
                    <Input id="from" name="from" type="date" defaultValue={filters.from ?? ""} />
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor="to">To</Label>
                    <Input id="to" name="to" type="date" defaultValue={filters.to ?? ""} />
                </div>
                <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
                    <Button type="submit">Filter</Button>
                    {hasAuditFilters(filters) && <Button asChild variant="outline"><Link href="/admin/audit">Clear</Link></Button>}
                </div>
            </form>

            {error ? (
                <p role="alert" data-testid="audit-filter-error" className="rounded-lg border border-coral/60 bg-coral/10 p-3 text-sm">{error}</p>
            ) : entries.length === 0 ? (
                result && result.page.number > 0 && result.page.totalElements > 0 ? (
                    <EmptyState title="This page is empty" description="The log is shorter than when this link was made."
                                action={{ label: "Go to the first page", href: auditHref(filters) }} />
                ) : hasAuditFilters(filters) ? (
                    <EmptyState icon={<SearchX />} title="No entries match these filters"
                                action={{ label: "Clear filters", href: "/admin/audit" }} />
                ) : (
                    <EmptyState icon={<ScrollText />} title="No audit entries yet"
                                description="Entries appear when an admin changes something." />
                )
            ) : (
                <>
                    <div className="overflow-x-auto rounded-xl border bg-card">
                        <table className="w-full text-left text-sm" data-testid="audit-table">
                            <caption className="sr-only">Audit entries, newest first</caption>
                            <thead className="border-b bg-muted/50 text-xs uppercase text-muted-foreground">
                                <tr>
                                    <th scope="col" className="px-4 py-3 font-medium">Date</th>
                                    <th scope="col" className="px-4 py-3 font-medium">Actor</th>
                                    <th scope="col" className="px-4 py-3 font-medium">Action</th>
                                    <th scope="col" className="px-4 py-3 font-medium">Entity</th>
                                    <th scope="col" className="px-4 py-3 font-medium">Details</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {entries.map((entry, index) => {
                                    const actor = actors[index];
                                    const actorId = getUserId(actor);
                                    const entityHref = auditEntityHref(entry.entityType, entry.entityId);
                                    const entity = entry.entityId != null ? `${entry.entityType} #${entry.entityId}` : entry.entityType;
                                    return (
                                        <tr key={entry.uri ?? index} data-testid="audit-row">
                                            <td className="whitespace-nowrap px-4 py-3">{formatDateTime(entry.timestamp)}</td>
                                            <td className="px-4 py-3">
                                                {actor && actorId
                                                    ? <Link href={`/users/${actorId}`} className="underline-offset-2 hover:underline" title={displayName(actor)}>{actor.email}</Link>
                                                    : <span className="text-muted-foreground">System</span>}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 font-medium" data-testid="audit-action">{titleCase(entry.action)}</td>
                                            <td className="whitespace-nowrap px-4 py-3" data-testid="audit-entity">
                                                {entityHref ? <Link href={entityHref} className="underline-offset-2 hover:underline">{entity}</Link> : entity}
                                            </td>
                                            <td className="max-w-xs truncate px-4 py-3 text-muted-foreground" title={entry.details ?? undefined}>
                                                {entry.details || "—"}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    {result?.capped && (
                        <p className="text-xs text-muted-foreground" data-testid="audit-capped">
                            Only the newest 1,000 entries were filtered. Narrow the filters with an actor or an action to reach older ones.
                        </p>
                    )}
                </>
            )}

            {result && <Pagination page={result.page} pathname="/admin/audit" searchParams={paginationParams} />}
        </div>
    );
}
