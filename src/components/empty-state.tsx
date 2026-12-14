import Link from "next/link";
import { Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
    title: string;
    description?: string;
    /** Optional next step, e.g. { label: "Add a vehicle", href: "/company/vehicles/new" } */
    action?: { label: string; href: string };
    icon?: React.ReactNode;
};

/** Shown instead of an empty list, so the page never looks broken or blank */
export function EmptyState({ title, description, action, icon }: Props) {
    return (
        <div data-testid="empty-state"
             className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-card px-6 py-12 text-center">
            <span aria-hidden="true" className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground [&_svg]:size-6">
                {icon ?? <Inbox />}
            </span>
            <h2 className="font-display text-lg font-semibold">{title}</h2>
            {description && <p className="max-w-md text-sm text-muted-foreground">{description}</p>}
            {action && (
                <Button asChild size="sm" className="mt-1">
                    <Link href={action.href}>{action.label}</Link>
                </Button>
            )}
        </div>
    );
}
