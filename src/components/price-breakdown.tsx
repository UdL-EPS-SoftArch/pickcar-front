import { Lock } from "lucide-react";
import { Money } from "@/components/money";
import { formatTaxRate, type PriceBreakdownData } from "@/lib/price";
import { cn } from "@/lib/utils";

type Props = PriceBreakdownData & { className?: string };

/**
 * Price of a booking as the backend froze it: daily rate × days, extras, taxes and total,
 * with the deposit apart because it is held, not charged. Build the props with
 * priceBreakdownFromBooking(booking). No amount is calculated here.
 */
export function PriceBreakdown({ dailyPriceCents, days, extrasCents, taxRate, taxesCents, totalCents, depositCents, className }: Props) {
    const taxLabel = formatTaxRate(taxRate);

    return (
        <section aria-label="Price breakdown" data-testid="price-breakdown" className={cn("space-y-3", className)}>
            <dl className="space-y-2 text-sm">
                <div className="flex items-baseline justify-between gap-4" data-testid="price-rental">
                    <dt>Rental</dt>
                    <dd className="text-right">
                        {days !== null && <span>{days} {days === 1 ? "day" : "days"} × </span>}
                        <Money cents={dailyPriceCents} />
                        <span className="text-muted-foreground"> / day</span>
                    </dd>
                </div>
                {extrasCents !== null && extrasCents > 0 && (
                    <div className="flex items-baseline justify-between gap-4" data-testid="price-extras">
                        <dt>Extras</dt>
                        <dd><Money cents={extrasCents} /></dd>
                    </div>
                )}
                <div className="flex items-baseline justify-between gap-4" data-testid="price-taxes">
                    <dt>Taxes{taxLabel && <span className="text-muted-foreground"> ({taxLabel})</span>}</dt>
                    <dd><Money cents={taxesCents} /></dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-t pt-2 text-base font-semibold" data-testid="price-total">
                    <dt>Total</dt>
                    <dd><Money cents={totalCents} /></dd>
                </div>
            </dl>

            {depositCents !== null && depositCents > 0 && (
                <div className="flex gap-3 rounded-lg border border-dashed bg-muted/40 p-3 text-sm" data-testid="price-deposit">
                    <Lock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <div className="flex-1 space-y-1">
                        <div className="flex items-baseline justify-between gap-4">
                            <p className="font-medium">Deposit <span className="font-normal text-muted-foreground">(not charged)</span></p>
                            <Money cents={depositCents} />
                        </div>
                        <p className="text-muted-foreground">Held on your card, released after return if there are no incidents.</p>
                    </div>
                </div>
            )}
        </section>
    );
}
