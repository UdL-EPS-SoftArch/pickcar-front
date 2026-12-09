// Status enums of the backend entities (pickcar-API domain/*.java). Entity types import them from here.
// UserStatus lives in user.ts. Incident has no status enum in the backend yet.

/** DriverProfile.VerificationStatus */
export type VerificationStatus = "PENDING" | "APPROVED" | "REJECTED";
/** Document.Status */
export type DocumentStatus = "UPLOADED" | "APPROVED" | "REJECTED";
/** Company.Status */
export type CompanyStatus = "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
/** Vehicle.Status */
export type VehicleStatus = "PENDING" | "ACTIVE" | "PAUSED" | "REJECTED" | "RETIRED";
/** Booking.Status */
export type BookingStatus = "PENDING_PAYMENT" | "CONFIRMED" | "ACTIVE" | "COMPLETED" | "CANCELLED" | "EXPIRED";
/** Payment.Status */
export type PaymentStatus = "PENDING" | "SUCCEEDED" | "FAILED";
