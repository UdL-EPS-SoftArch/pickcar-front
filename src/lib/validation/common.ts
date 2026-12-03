import { z } from "zod";
import { BACKEND_MESSAGES } from "./messages";

/** @NotBlank: at least one non-whitespace character. The value is not trimmed. */
export function notBlank() {
    return z.string().refine((value) => value.trim().length > 0, BACKEND_MESSAGES.notBlank);
}

/** @Length(min, max), counted in UTF-16 code units like Java's String.length() */
export function length(min: number, max: number) {
    return z.string().refine((value) => value.length >= min && value.length <= max, BACKEND_MESSAGES.length(min, max));
}

/**
 * @Email from Hibernate accepts any `local@domain` without spaces (even with no TLD,
 * e.g. `user@localhost`), so this stays as permissive as the backend instead of
 * using z.email(), which would reject addresses the backend takes.
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+$/;

/** @NotBlank @Email. Blank values only report "must not be blank", like the backend. */
export function email() {
    return notBlank().refine((value) => value.trim().length === 0 || EMAIL_PATTERN.test(value), BACKEND_MESSAGES.email);
}

/** Optional free text: empty inputs are sent as null */
export function optionalText() {
    return z
        .string()
        .transform((value) => (value.trim() === "" ? null : value.trim()))
        .nullable();
}
