/**
 * Default Hibernate Validator messages, copied word for word so the client shows
 * the same text as the backend and the .feature files can reuse backend scenarios.
 */
export const BACKEND_MESSAGES = {
    /** @NotBlank */
    notBlank: "must not be blank",
    /** @Email */
    email: "must be a well-formed email address",
    /** @Length(min, max) */
    length: (min: number, max: number) => `length must be between ${min} and ${max}`,
} as const;
