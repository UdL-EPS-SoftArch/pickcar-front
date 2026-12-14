import { cn } from "@/lib/utils";
import { formatCents } from "@/lib/money";

/** An amount in cents shown as EUR, e.g. <Money cents={1250} /> -> "12,50 €" */
export function Money({ cents, fallback, className }: { cents: number | null | undefined; fallback?: string; className?: string }) {
    return (
        <span data-cents={cents ?? undefined} className={cn("tabular-nums whitespace-nowrap", className)}>
            {formatCents(cents, fallback)}
        </span>
    );
}
