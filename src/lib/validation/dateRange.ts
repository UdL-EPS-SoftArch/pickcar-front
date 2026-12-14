import { z } from "zod";
import { dateRangeErrors } from "../dates";

/**
 * Pickup and return fields for any form that has them (search, vehicle details, booking).
 * Combine with your own fields and add `.superRefine(refineDateRange)`.
 */
export const dateRangeShape = {
    pickup: z.string(),
    dropoff: z.string(),
};

export type DateRangeValues = { pickup: string; dropoff: string };

/** Puts each date error on its own field, so the picker shows it next to the input */
export function refineDateRange(values: DateRangeValues, ctx: z.RefinementCtx) {
    const errors = dateRangeErrors(values.pickup, values.dropoff);
    if (errors.pickup) ctx.addIssue({ code: "custom", path: ["pickup"], message: errors.pickup });
    if (errors.dropoff) ctx.addIssue({ code: "custom", path: ["dropoff"], message: errors.dropoff });
}

/** Just the two dates, already validated */
export const dateRangeSchema = z.object(dateRangeShape).superRefine(refineDateRange);
