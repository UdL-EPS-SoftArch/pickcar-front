"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, SearchX } from "lucide-react";
import { BookingService } from "@/api/bookingApi";
import { isApiError } from "@/api/apiError";
import { clientAuthProvider } from "@/lib/authProvider";
import { isFinalFailure, PAYMENT_FAILURE_MESSAGES, paymentFailure, TEST_PAYMENT_METHODS, type PaymentFailure } from "@/lib/payment";
import { HoldCountdown } from "@/components/hold-countdown";
import { Money } from "@/components/money";
import { Button } from "@/components/ui/button";

type Props = {
    bookingId: string;
    holdExpiresAt: string | null;
    totalAmountCents: number | null;
    depositAmountCents: number | null;
};

/**
 * Pays the booking while its hold lasts. One click sends one request: the button is disabled
 * and a ref ignores clicks that arrive before React re-renders it. Each attempt has its own
 * idempotency key, kept only to retry an attempt whose answer was lost (network or 5xx).
 */
export function PaymentForm({ bookingId, holdExpiresAt, totalAmountCents, depositAmountCents }: Props) {
    const router = useRouter();
    const [method, setMethod] = useState<string>(TEST_PAYMENT_METHODS[0].id);
    const [paying, setPaying] = useState(false);
    const [failure, setFailure] = useState<{ kind: PaymentFailure; message: string } | null>(null);
    // Set by the countdown, also on mount: the server and the browser clocks may disagree
    const [expired, setExpired] = useState(false);
    const sending = useRef(false);
    const attemptKey = useRef<string | null>(null);
    const errorRef = useRef<HTMLDivElement>(null);

    const onExpire = useCallback(() => setExpired(true), []);

    // The pay button is disabled while sending, so send focus to the message
    useEffect(() => {
        if (failure) errorRef.current?.focus();
    }, [failure]);

    async function pay(event: React.FormEvent) {
        event.preventDefault();
        if (sending.current || expired) return;
        sending.current = true;
        setPaying(true);
        setFailure(null);
        attemptKey.current ??= crypto.randomUUID();
        try {
            await new BookingService(clientAuthProvider()).payBooking(bookingId, method, attemptKey.current);
            router.replace(`/me/bookings/${bookingId}`);
            router.refresh();
            return; // Stay disabled while the details page loads
        } catch (e) {
            // A definitive answer ends the attempt: the next one needs a new key, or the backend
            // would return this same result. A lost answer keeps the key to retry safely.
            if (isApiError(e) && e.status < 500) attemptKey.current = null;
            const kind = paymentFailure(e);
            const message = kind === "other"
                ? (isApiError(e) && e.status < 500 ? e.message : "The payment could not be completed, try again.")
                : PAYMENT_FAILURE_MESSAGES[kind];
            setFailure({ kind, message });
            if (kind === "expired") setExpired(true);
        }
        sending.current = false;
        setPaying(false);
    }

    const final = expired || (failure !== null && isFinalFailure(failure.kind));

    if (final) {
        return (
            <div data-testid="payment-closed" className="space-y-3 rounded-xl border border-dashed bg-card p-6 text-center">
                <SearchX aria-hidden="true" className="mx-auto size-8 text-muted-foreground" />
                <p ref={errorRef} tabIndex={-1} role="alert" className="font-semibold">
                    {failure && isFinalFailure(failure.kind) ? failure.message : PAYMENT_FAILURE_MESSAGES.expired}
                </p>
                {(!failure || failure.kind === "expired") && (
                    <p className="text-sm text-muted-foreground">Nothing was charged for it. The car is free for others again.</p>
                )}
                <div className="flex flex-wrap justify-center gap-2">
                    <Button asChild><Link href="/search">Search again</Link></Button>
                    <Button asChild variant="outline"><Link href={`/me/bookings/${bookingId}`}>Booking details</Link></Button>
                </div>
            </div>
        );
    }

    return (
        <form onSubmit={pay} className="space-y-5" data-testid="payment-form">
            {holdExpiresAt && (
                <p className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                    <Clock aria-hidden="true" className="size-4 shrink-0" />
                    <span>The car is held for you for <HoldCountdown holdExpiresAt={holdExpiresAt} onExpire={onExpire} />. Pay before then to confirm the booking.</span>
                </p>
            )}

            <fieldset className="space-y-2" disabled={paying}>
                <legend className="mb-2 text-sm font-medium">Card</legend>
                {TEST_PAYMENT_METHODS.map((option) => (
                    <label key={option.id} className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                        <input type="radio" name="paymentMethod" value={option.id} checked={method === option.id}
                               onChange={() => setMethod(option.id)} className="accent-primary" />
                        {option.label}
                    </label>
                ))}
                <p className="text-xs text-muted-foreground">
                    Test mode: no real card is charged. The payment provider is not decided yet.
                </p>
            </fieldset>

            <div className="space-y-1 text-sm">
                {totalAmountCents != null && (
                    <p className="flex justify-between"><span>Charged now</span><Money cents={totalAmountCents} className="font-semibold" /></p>
                )}
                {depositAmountCents != null && depositAmountCents > 0 && (
                    <p className="flex justify-between text-muted-foreground">
                        <span>Deposit held on the card, released after the trip</span><Money cents={depositAmountCents} />
                    </p>
                )}
            </div>

            {failure && (
                <div ref={errorRef} tabIndex={-1} role="alert" data-testid="payment-error" data-failure={failure.kind}
                     className="rounded-lg border border-coral/60 bg-coral/10 p-3 text-sm">
                    {failure.message}
                </div>
            )}

            <Button type="submit" className="w-full" disabled={paying} data-testid="pay-button">
                {paying ? "Paying…" : totalAmountCents != null ? <>Pay <Money cents={totalAmountCents} /></> : "Pay"}
            </Button>
        </form>
    );
}
