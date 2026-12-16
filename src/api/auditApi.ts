import type { AuthProvider } from "@/lib/authProvider";
import { getHal, isApiError, mergeHal } from "./halClient";
import { getPage, type Page, type PageRequest } from "./pagination";
import type { AuditLog } from "@/types/audit";
import type { User } from "@/types/user";

/** Newest first, always */
const SORT = "timestamp,desc";
const READ_ALL_PAGE_SIZE = 100;
/** Filtering in the frontend reads at most the newest 1000 entries */
export const AUDIT_READ_ALL_MAX_PAGES = 10;

/** Audit entries (pickcar-API #32): only an ADMIN can read them, the backend answers 403 otherwise */
export class AuditLogService {
    constructor(private authProvider: AuthProvider) {
    }

    /** One page of `path` (/auditLogs or one of its searches), newest first */
    async getEntries(path: string, request: PageRequest): Promise<Page<AuditLog>> {
        return getPage<AuditLog>(path, "auditLogs", { ...request, sort: SORT }, this.authProvider);
    }

    /**
     * Every entry of `path`, newest first, for filters the backend cannot apply. `capped` says
     * that there were more than the newest 1000 entries and the rest were not read.
     */
    async getAllEntries(path: string): Promise<{ items: AuditLog[]; capped: boolean }> {
        const items: AuditLog[] = [];
        for (let page = 0; page < AUDIT_READ_ALL_MAX_PAGES; page++) {
            const result = await this.getEntries(path, { page, size: READ_ALL_PAGE_SIZE });
            items.push(...result.items);
            if (page + 1 >= result.page.totalPages) return { items, capped: false };
        }
        return { items, capped: true };
    }

    /** The user who acted, or null for system events (the backend answers 404) */
    async getActor(entry: Pick<AuditLog, "uri">): Promise<User | null> {
        if (!entry.uri) return null;
        try {
            return mergeHal<User>(await getHal(`${entry.uri}/admin`, this.authProvider));
        } catch (error) {
            if (isApiError(error) && error.status === 404) return null;
            throw error;
        }
    }
}
