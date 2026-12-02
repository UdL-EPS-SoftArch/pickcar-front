import { z } from "zod";
import { email, length, notBlank, optionalText } from "./common";

/*
 * Mirrors pickcar-API domain/User.java:
 *   email    @NotBlank @Email
 *   password @NotBlank @Length(min = 8, max = 256)
 *   fullName, phone: no constraints
 *
 * The backend has a PasswordValidator (letters + digits) but does not use it yet.
 * If it gets wired in, add that rule to `password` here.
 */

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 256;

export const userEmailSchema = email();

export const passwordSchema = notBlank().pipe(length(PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH));

/** POST /users (registration). Role and status are assigned by the backend. */
export const newUserSchema = z.object({
    email: userEmailSchema,
    password: passwordSchema,
    fullName: optionalText(),
    phone: optionalText(),
});
export type NewUserInput = z.input<typeof newUserSchema>;
export type NewUserValues = z.output<typeof newUserSchema>;

/**
 * Login form. Only checks that both fields are filled in and the email looks right:
 * password length is not checked, so the backend decides if the credentials are valid.
 */
export const loginSchema = z.object({
    email: userEmailSchema,
    password: notBlank(),
});
export type LoginValues = z.infer<typeof loginSchema>;

/** PATCH /users/{id} profile fields */
export const userProfileSchema = z.object({
    fullName: optionalText(),
    phone: optionalText(),
});
export type UserProfileInput = z.input<typeof userProfileSchema>;
export type UserProfileValues = z.output<typeof userProfileSchema>;

/** Password change: the new password follows the registration rules */
export const changePasswordSchema = z.object({
    currentPassword: notBlank(),
    newPassword: passwordSchema,
});
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
