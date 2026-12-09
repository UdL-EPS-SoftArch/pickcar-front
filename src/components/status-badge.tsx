import { cn } from "@/lib/utils";
import type { UserStatus } from "@/types/user";
import type {
    BookingStatus,
    CompanyStatus,
    DocumentStatus,
    PaymentStatus,
    VehicleStatus,
    VerificationStatus,
} from "@/types/status";

type Tone = "success" | "warning" | "danger" | "info" | "neutral";

// Text is always shown: the colour is never the only signal
const TONE_CLASSES: Record<Tone, string> = {
    success: "border-mint/50 bg-mint/15 text-night",
    warning: "border-amber-300 bg-amber-50 text-amber-900",
    danger: "border-coral/60 bg-coral/15 text-night",
    info: "border-night/20 bg-night/10 text-night",
    neutral: "border-border bg-muted text-muted-foreground",
};

type Entry = { label: string; tone: Tone };

// One table per backend enum. TypeScript checks that every value has an entry.
const STATUSES = {
    user: {
        PENDING_EMAIL: { label: "Email not verified", tone: "warning" },
        ACTIVE: { label: "Active", tone: "success" },
    } satisfies Record<UserStatus, Entry>,
    verification: {
        PENDING: { label: "Pending review", tone: "warning" },
        APPROVED: { label: "Verified", tone: "success" },
        REJECTED: { label: "Rejected", tone: "danger" },
    } satisfies Record<VerificationStatus, Entry>,
    document: {
        UPLOADED: { label: "In review", tone: "warning" },
        APPROVED: { label: "Approved", tone: "success" },
        REJECTED: { label: "Rejected", tone: "danger" },
    } satisfies Record<DocumentStatus, Entry>,
    company: {
        PENDING: { label: "Pending review", tone: "warning" },
        APPROVED: { label: "Approved", tone: "success" },
        REJECTED: { label: "Rejected", tone: "danger" },
        SUSPENDED: { label: "Suspended", tone: "danger" },
    } satisfies Record<CompanyStatus, Entry>,
    vehicle: {
        PENDING: { label: "Pending review", tone: "warning" },
        ACTIVE: { label: "Active", tone: "success" },
        PAUSED: { label: "Paused", tone: "neutral" },
        REJECTED: { label: "Rejected", tone: "danger" },
        RETIRED: { label: "Retired", tone: "neutral" },
    } satisfies Record<VehicleStatus, Entry>,
    booking: {
        PENDING_PAYMENT: { label: "Awaiting payment", tone: "warning" },
        CONFIRMED: { label: "Confirmed", tone: "info" },
        ACTIVE: { label: "In progress", tone: "success" },
        COMPLETED: { label: "Completed", tone: "neutral" },
        CANCELLED: { label: "Cancelled", tone: "neutral" },
        EXPIRED: { label: "Expired", tone: "neutral" },
    } satisfies Record<BookingStatus, Entry>,
    payment: {
        PENDING: { label: "Pending", tone: "warning" },
        SUCCEEDED: { label: "Paid", tone: "success" },
        FAILED: { label: "Failed", tone: "danger" },
    } satisfies Record<PaymentStatus, Entry>,
};

export type StatusKind = keyof typeof STATUSES;

/** "PENDING_PAYMENT" -> "Pending payment", for values the tables do not know yet */
function humanize(value: string): string {
    const words = value.toLowerCase().replace(/_/g, " ");
    return words.charAt(0).toUpperCase() + words.slice(1);
}

/** The label and tone a status gets, also for values the tables do not know (neutral) */
export function statusEntry(kind: StatusKind, value: string): Entry {
    const table: Record<string, Entry> = STATUSES[kind];
    return table[value] ?? { label: humanize(value), tone: "neutral" };
}

type Props<K extends StatusKind> = {
    /** Which enum the value belongs to: the same value means different things (e.g. ACTIVE) */
    kind: K;
    value: keyof (typeof STATUSES)[K] | (string & {}) | null | undefined;
    className?: string;
};

/** Status of a backend entity as a coloured badge with text */
export function StatusBadge<K extends StatusKind>({ kind, value, className }: Props<K>) {
    if (!value) return null;
    const { label, tone } = statusEntry(kind, String(value));
    return (
        <span data-testid="status-badge" data-status={String(value)}
              className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
                  TONE_CLASSES[tone], className)}>
            {label}
        </span>
    );
}
