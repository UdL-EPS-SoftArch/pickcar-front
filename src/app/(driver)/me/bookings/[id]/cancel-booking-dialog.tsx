"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BookingService } from "@/api/bookingApi";
import { isApiError } from "@/api/apiError";
import { clientAuthProvider } from "@/lib/authProvider";
import { cancellationPolicyRule } from "@/lib/booking-actions";
import { Money } from "@/components/money";
import { Button } from "@/components/ui/button";
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { BookingEntity } from "@/types/booking";

type Props = {
    bookingId: string;
    booking: Pick<BookingEntity, "status" | "refundPreviewCents" | "cancellationPolicy">;
};

type Preview = Pick<BookingEntity, "status" | "refundPreviewCents">;

/**
 * "Cancel booking" opens a confirmation with the refund the backend would give right now.
 * "Keep booking" closes it without any request; "Confirm cancellation" sends one PATCH, even
 * if it is clicked twice. Afterwards the page reloads and shows the cancellation and refund.
 */
export function CancelBookingDialog({ bookingId, booking }: Props) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    // The preview depends on the time left to pickup: read it again when the dialog opens
    const [preview, setPreview] = useState<Preview>(booking);
    const [cancelling, setCancelling] = useState(false);
    const [error, setError] = useState<string | null>(null);
    // Guards double clicks before React re-renders the disabled button
    const sending = useRef(false);
    const errorRef = useRef<HTMLParagraphElement>(null);

    // The confirm button is disabled while sending, so focus would fall out of the dialog
    useEffect(() => {
        if (error) errorRef.current?.focus();
    }, [error]);

    const service = () => new BookingService(clientAuthProvider());

    async function onOpenChange(next: boolean) {
        if (cancelling) return;
        setOpen(next);
        setError(null);
        if (!next) return;
        try {
            const fresh = await service().getBooking(bookingId);
            if (fresh) setPreview({ status: fresh.status, refundPreviewCents: fresh.refundPreviewCents ?? null });
        } catch {
            // Keep the preview the page was rendered with
        }
    }

    async function confirm() {
        if (sending.current) return;
        sending.current = true;
        setCancelling(true);
        setError(null);
        try {
            await service().cancelBooking(bookingId);
            setOpen(false);
            router.refresh();
        } catch (e) {
            setError(isApiError(e) ? e.message : "The booking could not be cancelled, try again later.");
            sending.current = false;
        } finally {
            setCancelling(false);
        }
    }

    const canCancel = preview.refundPreviewCents !== null && preview.refundPreviewCents !== undefined;
    const rule = cancellationPolicyRule(booking.cancellationPolicy);

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogTrigger asChild>
                <Button variant="outline" className="w-full" data-action="cancel">Cancel booking</Button>
            </AlertDialogTrigger>
            <AlertDialogContent data-testid="cancel-dialog">
                <AlertDialogHeader>
                    <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
                    <AlertDialogDescription asChild>
                        <div className="space-y-3">
                            {canCancel ? (
                                <p className="text-base text-foreground" data-testid="refund-preview">
                                    {preview.status === "PENDING_PAYMENT"
                                        ? "You have not paid yet, so nothing is refunded and nothing is charged."
                                        : <>You will get back <Money cents={preview.refundPreviewCents} className="font-semibold" />.</>}
                                </p>
                            ) : (
                                <p className="text-base text-foreground">This booking can no longer be cancelled.</p>
                            )}
                            {rule && preview.status !== "PENDING_PAYMENT" && <p>{rule}</p>}
                            <p>Any deposit hold on your card is released.</p>
                        </div>
                    </AlertDialogDescription>
                </AlertDialogHeader>
                {error && (
                    <p ref={errorRef} tabIndex={-1} role="alert" data-testid="cancel-error" className="rounded-lg border border-coral/60 bg-coral/10 p-3 text-sm">
                        {error}
                    </p>
                )}
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={cancelling}>Keep booking</AlertDialogCancel>
                    {canCancel && (
                        <Button variant="destructive" onClick={confirm} disabled={cancelling} data-testid="confirm-cancel">
                            {cancelling ? "Cancelling…" : "Confirm cancellation"}
                        </Button>
                    )}
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
