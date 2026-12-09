"use client";

import { MailWarning } from "lucide-react";
import { useAuth } from "@/app/components/authentication";

/**
 * Shown on every page while the account is PENDING_EMAIL. The backend lets these users
 * log in (RegisterUser.feature) but not book, so they need to know why.
 * Not dismissible on purpose: it goes away once the email is verified (#15).
 */
export default function EmailVerificationBanner() {
    const { status } = useAuth();
    if (status !== "PENDING_EMAIL") return null;

    return (
        <div role="status" data-testid="email-verification-banner"
             className="border-b border-coral/40 bg-coral/10 text-foreground">
            <div className="mx-auto flex w-full max-w-6xl items-center gap-2 px-4 py-2 text-sm sm:px-6">
                <MailWarning aria-hidden="true" className="size-4 shrink-0 text-coral" />
                <p>
                    <span className="font-semibold">Verify your email to book.</span>{" "}
                    Open the link we sent you when you registered.
                </p>
            </div>
        </div>
    );
}
