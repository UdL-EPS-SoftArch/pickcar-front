import { z } from "zod";
import { length, notBlank } from "./common";

/*
 * Mirrors pickcar-API domain/DriverProfile.java:
 *   licenceFrontDoc, licenceBackDoc @NotBlank
 *   rejectionReason @Length(max = 500), set by an admin when rejecting
 * verificationStatus, user and dates are read-only or set by the backend.
 */

export const REJECTION_REASON_MAX_LENGTH = 500;

export const driverProfileSchema = z.object({
    licenceFrontDoc: notBlank(),
    licenceBackDoc: notBlank(),
});
export type DriverProfileValues = z.infer<typeof driverProfileSchema>;

/** Hibernate's @Length default min is 0, so the message reads "between 0 and 500" */
export const rejectionSchema = z.object({
    rejectionReason: length(0, REJECTION_REASON_MAX_LENGTH),
});
export type RejectionValues = z.infer<typeof rejectionSchema>;
