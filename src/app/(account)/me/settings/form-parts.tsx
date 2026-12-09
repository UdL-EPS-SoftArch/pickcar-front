import { Label } from "@/components/ui/label";

/** Label, input and its error, wired with aria-describedby */
export function Field({ id, label, error, hint, children }: {
    id: string;
    label: string;
    error?: string;
    hint?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="grid gap-1.5">
            <Label htmlFor={id}>{label}</Label>
            {children}
            {hint && !error && <p id={`${id}-hint`} className="text-xs text-muted-foreground">{hint}</p>}
            {error && <p id={`${id}-error`} role="alert" className="text-sm text-destructive">{error}</p>}
        </div>
    );
}

/** aria props for an input inside Field */
export function describedBy(id: string, error?: string, hasHint = false) {
    return {
        "aria-invalid": !!error,
        "aria-describedby": error ? `${id}-error` : hasHint ? `${id}-hint` : undefined,
    };
}

/** Result of the last save, announced to screen readers */
export function FormMessage({ message }: { message: { kind: "success" | "error"; text: string } | null }) {
    if (!message) return null;
    return message.kind === "success" ? (
        <p role="status" data-testid="form-success" className="rounded-md bg-mint/15 px-3 py-2 text-sm text-night">{message.text}</p>
    ) : (
        <p role="alert" className="rounded-md bg-coral/10 px-3 py-2 text-sm text-foreground">{message.text}</p>
    );
}
