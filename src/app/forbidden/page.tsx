import type { Metadata } from "next";
import Link from "next/link";
import { ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Access denied", robots: { index: false } };

export default function ForbiddenPage() {
    return (
        <main className="mx-auto flex w-full max-w-md flex-col items-center gap-4 px-4 py-24 text-center">
            <ShieldX aria-hidden="true" className="size-12 text-destructive" />
            <h1 className="font-display text-2xl font-semibold">Access denied</h1>
            <p className="text-muted-foreground">
                Your account cannot open this page. If you think it should, log in with another account.
            </p>
            <Button asChild>
                <Link href="/">Go to the home page</Link>
            </Button>
        </main>
    );
}
