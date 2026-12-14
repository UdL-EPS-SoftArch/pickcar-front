import Link from "next/link";
import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
    /** Entity status: the banner only shows for "REJECTED" */
    status: string | null | undefined;
    /** rejectionReason from the backend (DriverProfile, Company…) */
    reason?: string | null;
    /** What was rejected, e.g. "Your driver profile" */
    subject?: string;
    /** Where the user can fix it, e.g. the documents page */
    actionHref?: string;
    actionLabel?: string;
};

/** Tells a driver or company why their profile, documents or vehicle were rejected, and how to fix it */
export function RejectionBanner({ status, reason, subject = "Your profile", actionHref, actionLabel = "Fix it" }: Props) {
    if (status !== "REJECTED") return null;

    return (
        <div role="alert" data-testid="rejection-banner"
             className="flex flex-col gap-3 rounded-xl border border-coral/60 bg-coral/10 p-4 text-foreground sm:flex-row sm:items-center">
            <CircleAlert aria-hidden="true" className="size-5 shrink-0 text-coral" />
            <div className="flex-1 space-y-1 text-sm">
                <p className="font-semibold">{subject} was rejected</p>
                <p>{reason?.trim() || "No reason was given. Contact support for details."}</p>
            </div>
            {actionHref && (
                <Button asChild size="sm" variant="outline">
                    <Link href={actionHref}>{actionLabel}</Link>
                </Button>
            )}
        </div>
    );
}
