import { z } from "zod";
import { parseEurosToCents } from "../money";
import { dateRangeShape, refineDateRange } from "./dateRange";

/** Messages reused by landing.feature and search.feature */
export const SEARCH_MESSAGES = {
    locationRequired: "Location is required",
    invalidPrice: "Enter an amount like 45 or 45,50",
} as const;

/** Landing form and search filters: where, when and (optionally) what */
export const searchSchema = z
    .object({
        location: z.string().refine((v) => v.trim() !== "", SEARCH_MESSAGES.locationRequired),
        ...dateRangeShape,
        transmission: z.string().optional(),
        category: z.string().optional(),
        /** Euros as typed; sent as cents */
        maxPrice: z
            .string()
            .optional()
            .refine((v) => !v?.trim() || parseEurosToCents(v) !== null, SEARCH_MESSAGES.invalidPrice),
    })
    .superRefine(refineDateRange);

export type SearchValues = z.infer<typeof searchSchema>;
