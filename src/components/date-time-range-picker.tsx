"use client";

import { useSyncExternalStore } from "react";
import type { FieldValues, Path, UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { minPickupValue } from "@/lib/dates";
import type { DateRangeValues } from "@/lib/validation";

// The current minute is read on each render; nothing needs to trigger a re-render
const noSubscription = () => () => {};

type Props<T extends FieldValues & DateRangeValues> = {
    /** The form from useForm(), validated with dateRangeShape + refineDateRange */
    form: UseFormReturn<T>;
    /** Prefix for the input ids if a page has more than one picker */
    idPrefix?: string;
    className?: string;
};

/**
 * Pickup and return date/time for search, vehicle details and booking.
 * Native datetime-local inputs: keyboard support, the phone's own picker, and `min`
 * greys out past days. The rules live in refineDateRange so every form shows the same errors.
 * Values stay local ("YYYY-MM-DDTHH:mm"); send them with toZonedIso().
 */
export function DateTimeRangePicker<T extends FieldValues & DateRangeValues>({ form, idPrefix = "", className }: Props<T>) {
    const { register, watch, formState: { errors } } = form;
    // Fixed field names: forms using the picker have `pickup` and `dropoff` (DateRangeValues)
    const pickupName = "pickup" as Path<T>;
    const dropoffName = "dropoff" as Path<T>;
    const pickup = watch(pickupName) as string | undefined;

    // No `min` in the server HTML (its clock and time zone are not the user's); the browser adds it
    const now = useSyncExternalStore(noSubscription, minPickupValue, () => undefined);

    const fields = [
        {
            name: pickupName,
            id: `${idPrefix}pickup`,
            label: "Pickup",
            min: now,
            error: errors.pickup?.message as string | undefined,
            // Changing the pickup re-checks the return date
            registration: register(pickupName, { deps: [dropoffName] }),
        },
        {
            name: dropoffName,
            id: `${idPrefix}dropoff`,
            label: "Return",
            min: pickup || now,
            error: errors.dropoff?.message as string | undefined,
            registration: register(dropoffName),
        },
    ];

    return (
        <fieldset className={cn("grid gap-4 sm:grid-cols-2", className)}>
            <legend className="sr-only">Rental dates</legend>
            {fields.map(({ id, label, min, error, registration }) => (
                <div key={id} className="grid gap-1.5">
                    <Label htmlFor={id} className="text-sm font-medium">{label}</Label>
                    <Input
                        id={id}
                        type="datetime-local"
                        min={min}
                        aria-invalid={!!error}
                        aria-describedby={error ? `${id}-error` : undefined}
                        className="h-11"
                        {...registration}
                    />
                    {error && (
                        <p id={`${id}-error`} role="alert" className="text-sm text-destructive">{error}</p>
                    )}
                </div>
            ))}
        </fieldset>
    );
}
