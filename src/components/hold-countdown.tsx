"use client";

import { useEffect, useState } from "react";
import { formatCountdown, holdRemaining, type HoldRemaining } from "@/lib/payment";

type Props = {
    holdExpiresAt: string;
    /** Called once when the countdown reaches zero */
    onExpire?: () => void;
};

/**
 * Minutes and seconds left on a booking's hold, updated every second. Screen readers are not
 * told every tick (that would be noise): only the time when it starts and when it ends.
 */
export function HoldCountdown({ holdExpiresAt, onExpire }: Props) {
    // Rendered on the server too: the first value must not depend on the client's clock
    const [remaining, setRemaining] = useState<HoldRemaining | null>(null);

    useEffect(() => {
        let fired = false;
        const tick = () => {
            const next = holdRemaining(holdExpiresAt);
            setRemaining(next);
            if (next?.expired && !fired) {
                fired = true;
                onExpire?.();
            }
            return next;
        };
        if (tick()?.expired) return;
        const timer = setInterval(() => {
            if (tick()?.expired) clearInterval(timer);
        }, 1000);
        return () => clearInterval(timer);
    }, [holdExpiresAt, onExpire]);

    if (!remaining) return <span data-testid="hold-countdown">--:--</span>;
    return (
        <span data-testid="hold-countdown" className="font-mono tabular-nums">
            <span aria-hidden="true">{formatCountdown(remaining.totalSeconds)}</span>
            <span className="sr-only">
                {remaining.expired ? "Expired" : `${Math.ceil(remaining.totalSeconds / 60)} minutes left`}
            </span>
        </span>
    );
}
