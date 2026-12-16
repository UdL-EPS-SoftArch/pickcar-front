import type { PageInfo } from "../api/pagination";
import type { AuditLogEntity } from "../types/audit";

// Filters of /admin/audit (#42). pickcar-API can search by one field at a time (actor or
// action) and has no date search, so one filter goes to the backend and the rest are applied
// here. Relative imports: the e2e steps load this file with ts-node, which has no @/ alias.

type SearchParams = Record<string, string | string[] | undefined>;

export type AuditFilters = {
    /** Numeric id of the user who acted */
    actor?: string;
    action?: string;
    entityType?: string;
    /** yyyy-mm-dd, inclusive, in the local time of the Next.js server */
    from?: string;
    to?: string;
};

/** Actions pickcar-API records: REST changes by an admin, @Audited services, cancellations and denied access */
export const AUDIT_ACTIONS = [
    "CREATE", "UPDATE", "DELETE", "STATUS_CHANGE", "APPROVE", "REJECT", "CAPTURE_DEPOSIT", "CANCEL", "ACCESS_DENIED",
] as const;

/** Entity types pickcar-API exports over REST, plus "Security" for access events */
export const AUDIT_ENTITY_TYPES = [
    "Booking", "BookingExtra", "Company", "Document", "DriverProfile", "Inspection", "Payment", "PickupPoint",
    "Record", "Security", "User", "Vehicle",
] as const;

function first(params: SearchParams, key: string): string | undefined {
    const value = params[key];
    const text = (Array.isArray(value) ? value[0] : value)?.trim();
    return text ? text : undefined;
}

function isDay(value: string | undefined): value is string {
    const match = value?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return false;
    const [y, m, d] = match.slice(1).map(Number);
    const date = new Date(Date.UTC(y, m - 1, d));
    // Rejects days that do not exist, e.g. 2026-02-31
    return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

/** The filters in the URL. Values that cannot be valid (a non-numeric actor, a bad date) are dropped */
export function auditFiltersFromParams(params: SearchParams): AuditFilters {
    const actor = first(params, "actor");
    const action = first(params, "action");
    const entityType = first(params, "entityType");
    const from = first(params, "from");
    const to = first(params, "to");
    return {
        ...(actor && /^\d+$/.test(actor) ? { actor } : {}),
        ...(action && /^[A-Z_]+$/.test(action) ? { action } : {}),
        ...(entityType && /^[A-Za-z]+$/.test(entityType) ? { entityType } : {}),
        ...(isDay(from) ? { from } : {}),
        ...(isDay(to) ? { to } : {}),
    };
}

export function hasAuditFilters(filters: AuditFilters): boolean {
    return Object.values(filters).some(Boolean);
}

/** Error for filters that cannot match anything, or null */
export function auditFiltersError(filters: AuditFilters): string | null {
    if (filters.from && filters.to && filters.from > filters.to) return "The start date must be on or before the end date.";
    return null;
}

/**
 * Which backend query to use and which filters are left for the frontend. The actor goes to
 * the backend first (findByAdmin), then the action (findByAction).
 */
export function auditQuery(filters: AuditFilters): { path: string; rest: Omit<AuditFilters, "actor"> } {
    const { actor, action, ...others } = filters;
    if (actor) {
        return { path: `/auditLogs/search/findByAdmin?admin=${encodeURIComponent(`/users/${actor}`)}`, rest: { action, ...others } };
    }
    if (action) {
        return { path: `/auditLogs/search/findByAction?action=${encodeURIComponent(action)}`, rest: others };
    }
    return { path: "/auditLogs", rest: others };
}

function startOfDay(day: string): number {
    return new Date(`${day}T00:00:00`).getTime();
}

/** Whether an entry passes the filters the backend could not apply */
export function matchesAuditFilters(entry: Pick<AuditLogEntity, "action" | "entityType" | "timestamp">,
                                    filters: Omit<AuditFilters, "actor">): boolean {
    if (filters.action && entry.action !== filters.action) return false;
    if (filters.entityType && entry.entityType !== filters.entityType) return false;
    if (filters.from || filters.to) {
        const time = entry.timestamp ? new Date(entry.timestamp).getTime() : NaN;
        if (Number.isNaN(time)) return false;
        if (filters.from && time < startOfDay(filters.from)) return false;
        // Up to the end of the "to" day
        if (filters.to && time >= startOfDay(filters.to) + 24 * 60 * 60 * 1000) return false;
    }
    return true;
}

/** One page of a list that is already in memory, with the same page block as the backend */
export function pageOfList<T>(items: T[], page: number, size: number): { items: T[]; page: PageInfo } {
    return {
        items: items.slice(page * size, (page + 1) * size),
        page: { number: page, size, totalElements: items.length, totalPages: Math.ceil(items.length / size) },
    };
}

/** The filters' names in the URL, in this order */
export const AUDIT_FILTER_KEYS = ["actor", "action", "entityType", "from", "to"] as const;

/** /admin/audit with the filters, so the page can be shared and refreshed */
export function auditHref(filters: AuditFilters): string {
    const params = new URLSearchParams();
    for (const key of AUDIT_FILTER_KEYS) {
        if (filters[key]) params.set(key, filters[key]!);
    }
    const query = params.toString();
    return query ? `/admin/audit?${query}` : "/admin/audit";
}

/** Page where an admin can see the entity, when there is one */
export function auditEntityHref(entityType: string, entityId: number | null | undefined): string | null {
    if (entityId == null) return null;
    switch (entityType) {
        case "User": return `/users/${entityId}`;
        default: return null;
    }
}
