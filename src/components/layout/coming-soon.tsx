/** Placeholder for area pages that arrive in later issues */
export function ComingSoon({ title, issue }: { title: string; issue: number }) {
    return (
        <div className="space-y-2">
            <h1 className="font-display text-2xl font-semibold">{title}</h1>
            <p className="text-muted-foreground">Coming soon (#{issue}).</p>
        </div>
    );
}
