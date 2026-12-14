import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
    title: "Check your email",
};

// The link in the email opens the verification page (#15).
// Until the backend sends it (pickcar-API#28), no email arrives.
export default function CheckEmailPage() {
    return (
        <main className="flex min-h-screen items-start justify-center bg-mist px-4 py-12 sm:py-16">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>
                        <h1 className="font-display text-2xl font-bold text-night">Check your email</h1>
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4">
                    <p>We sent you a verification link. Open it to activate your account.</p>
                    <p className="text-sm text-muted-foreground">
                        Can&apos;t find it? Look in your spam folder. The link expires after a while, so use it soon.
                    </p>
                    <Button asChild variant="outline">
                        <Link href="/login">Go to log in</Link>
                    </Button>
                </CardContent>
            </Card>
        </main>
    );
}
