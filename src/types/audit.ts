import type { Resource } from "halfred";

/**
 * Mirrors pickcar-API domain/AuditLog.java. The user who acted (`admin`) is not in the JSON:
 * it is the link /auditLogs/{id}/admin, missing for system events.
 */
export interface AuditLogEntity {
    uri?: string;
    /** e.g. CREATE, UPDATE, DELETE, STATUS_CHANGE, APPROVE, REJECT, CANCEL, ACCESS_DENIED */
    action: string;
    /** Simple class name of the entity, e.g. "Booking", or "Security" */
    entityType: string;
    entityId?: number | null;
    /** ISO 8601 instant */
    timestamp?: string | null;
    details?: string | null;
}

export type AuditLog = AuditLogEntity & Resource;
