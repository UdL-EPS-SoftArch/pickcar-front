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

export const PASSWORDS_DO_NOT_MATCH = "Passwords do not match";

/**
 * Driver registration form (/register): the POST /users fields plus a password
 * confirmation, which is checked here only and never sent.
 */
export const driverRegistrationSchema = newUserSchema
    .extend({ confirmPassword: z.string() })
    .refine((values) => values.password === values.confirmPassword, {
        message: PASSWORDS_DO_NOT_MATCH,
        path: ["confirmPassword"],
    });
export type DriverRegistrationInput = z.input<typeof driverRegistrationSchema>;
export type DriverRegistrationValues = z.output<typeof driverRegistrationSchema>;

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

/** Settings form: the password change plus a confirmation, checked here only */
export const changePasswordFormSchema = changePasswordSchema
    .extend({ confirmPassword: z.string() })
    .refine((values) => values.newPassword === values.confirmPassword, {
        message: PASSWORDS_DO_NOT_MATCH,
        path: ["confirmPassword"],
    });
export type ChangePasswordFormValues = z.infer<typeof changePasswordFormSchema>;

/** pickcar-API UserEventHandler.requireCurrentPassword (403), also for a wrong current password */
export const CURRENT_PASSWORD_REJECTED = "Current password is required to change the password";
