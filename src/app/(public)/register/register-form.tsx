"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { UsersService } from "@/api/userApi";
import { isApiError } from "@/api/halClient";
import { anonymousAuthProvider } from "@/lib/authProvider";
import { useAuth } from "@/app/components/authentication";
import { useHydrated } from "@/lib/use-hydrated";
import {
    applyApiFieldErrors,
    driverRegistrationSchema,
    DriverRegistrationInput,
    DriverRegistrationValues,
} from "@/lib/validation";

export const EMAIL_TAKEN_MESSAGE = "This email is already registered";

const SERVER_FIELDS = ["email", "password", "fullName", "phone"] as const;

type FieldProps = {
    id: keyof DriverRegistrationInput;
    label: string;
    error?: string;
    hint?: string;
    children: React.ReactNode;
};

function Field({ id, label, error, hint, children }: FieldProps) {
    return (
        <div className="grid gap-1.5">
            <Label htmlFor={id}>{label}</Label>
            {children}
            {hint && !error && <p id={`${id}-hint`} className="text-xs text-muted-foreground">{hint}</p>}
            {error && <p id={`${id}-error`} className="text-sm text-red-600">{error}</p>}
        </div>
    );
}

export default function RegisterForm() {
    // Submit stays disabled until hydration, so the browser never submits natively (#13)
    const hydrated = useHydrated();
    const router = useRouter();
    const { user, isLoading } = useAuth();
    const [formError, setFormError] = useState<string | null>(null);
    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<DriverRegistrationInput, unknown, DriverRegistrationValues>({
        resolver: zodResolver(driverRegistrationSchema),
        defaultValues: { email: "", password: "", confirmPassword: "", fullName: "", phone: "" },
    });

    // POST /users only accepts anonymous users: send logged-in users home
    useEffect(() => {
        if (!isLoading && user) router.replace("/");
    }, [isLoading, user, router]);

    const onSubmit: SubmitHandler<DriverRegistrationValues> = async (values) => {
        setFormError(null);
        // Only the backend fields: the confirmation is never sent, and role/status are set by the backend
        const { email, password, fullName, phone } = values;
        try {
            await new UsersService(anonymousAuthProvider).createUser({ email, password, fullName, phone });
            router.push("/register/check-email");
        } catch (error) {
            if (!isApiError(error)) {
                setFormError("Could not reach the server. Try again later.");
                return;
            }
            if (error.status === 409) {
                // The only unique field on POST /users is the email
                setError("email", { type: "server", message: EMAIL_TAKEN_MESSAGE });
                return;
            }
            if (!applyApiFieldErrors(error, setError, SERVER_FIELDS)) {
                setFormError(error.message);
            }
        }
    };

    const describedBy = (id: keyof DriverRegistrationInput, hint = false) =>
        errors[id] ? `${id}-error` : hint ? `${id}-hint` : undefined;

    if (isLoading || user) {
        return <div className="h-96 w-full max-w-md" aria-hidden="true" />;
    }

    return (
        <Card className="w-full max-w-md">
            <CardHeader>
                <CardTitle>
                    <h1 className="font-display text-2xl font-bold text-night">Create your account</h1>
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                    Sign up as a driver to book cars at pickup points near you.
                </p>
            </CardHeader>
            <CardContent>
                <form method="post" onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
                    <Field id="email" label="Email" error={errors.email?.message}>
                        <Input
                            id="email"
                            type="email"
                            autoComplete="email"
                            aria-invalid={!!errors.email}
                            aria-describedby={describedBy("email")}
                            {...register("email")}
                        />
                    </Field>

                    <Field id="password" label="Password" error={errors.password?.message} hint="At least 8 characters">
                        <Input
                            id="password"
                            type="password"
                            autoComplete="new-password"
                            aria-invalid={!!errors.password}
                            aria-describedby={describedBy("password", true)}
                            {...register("password")}
                        />
                    </Field>

                    <Field id="confirmPassword" label="Confirm password" error={errors.confirmPassword?.message}>
                        <Input
                            id="confirmPassword"
                            type="password"
                            autoComplete="new-password"
                            aria-invalid={!!errors.confirmPassword}
                            aria-describedby={describedBy("confirmPassword")}
                            {...register("confirmPassword")}
                        />
                    </Field>

                    <Field id="fullName" label="Full name" error={errors.fullName?.message}>
                        <Input
                            id="fullName"
                            autoComplete="name"
                            aria-invalid={!!errors.fullName}
                            aria-describedby={describedBy("fullName")}
                            {...register("fullName")}
                        />
                    </Field>

                    <Field id="phone" label="Phone" error={errors.phone?.message}>
                        <Input
                            id="phone"
                            type="tel"
                            autoComplete="tel"
                            aria-invalid={!!errors.phone}
                            aria-describedby={describedBy("phone")}
                            {...register("phone")}
                        />
                    </Field>

                    {formError && (
                        <p role="alert" className="text-sm text-red-600">{formError}</p>
                    )}

                    <Button type="submit" className="mt-2" disabled={!hydrated || isSubmitting}>
                        {isSubmitting ? "Creating account..." : "Create account"}
                    </Button>

                    <p className="text-center text-sm text-muted-foreground">
                        Already have an account?{" "}
                        <Link href="/login" className="font-medium text-night underline-offset-4 hover:underline">
                            Log in
                        </Link>
                    </p>
                </form>
            </CardContent>
        </Card>
    );
}
