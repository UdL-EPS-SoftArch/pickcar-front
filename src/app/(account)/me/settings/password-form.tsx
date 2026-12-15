"use client";

import { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { changePasswordFormSchema, type ChangePasswordFormValues } from "@/lib/validation";
import { describedBy, Field, FormMessage } from "./form-parts";
import { useHydrated } from "@/lib/use-hydrated";

type Failure = { message?: string; fieldErrors?: Record<string, string> };

/**
 * Current, new and confirm. Goes through POST /api/auth/password, which also updates the
 * httpOnly session cookie, so the user stays logged in with the new password.
 */
export function PasswordForm() {
    // Submit stays disabled until hydration, so the browser never submits natively (#13)
    const hydrated = useHydrated();
    const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);
    const { register, handleSubmit, setError, reset, formState: { errors, isSubmitting } } = useForm<ChangePasswordFormValues>({
        resolver: zodResolver(changePasswordFormSchema),
        defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
    });

    const onSubmit: SubmitHandler<ChangePasswordFormValues> = async ({ currentPassword, newPassword }) => {
        setMessage(null);
        let res: Response;
        try {
            res = await fetch("/api/auth/password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ currentPassword, newPassword }),
            });
        } catch {
            setMessage({ kind: "error", text: "Could not change the password right now, try again later" });
            return;
        }

        if (res.ok) {
            reset();
            setMessage({ kind: "success", text: "Password changed" });
            return;
        }
        const failure = await res.json().catch(() => ({})) as Failure;
        if (res.status === 403) {
            setError("currentPassword", { type: "server", message: failure.message });
        } else if (res.status === 400 && failure.fieldErrors?.password) {
            setError("newPassword", { type: "server", message: failure.fieldErrors.password });
        } else {
            setMessage({ kind: "error", text: failure.message ?? "Could not change the password right now, try again later" });
        }
    };

    return (
        <Card>
            <CardHeader><CardTitle>Password</CardTitle></CardHeader>
            <CardContent>
                <form method="post" onSubmit={handleSubmit(onSubmit)} noValidate aria-label="Password" className="grid gap-4">
                    <Field id="currentPassword" label="Current password" error={errors.currentPassword?.message}>
                        <Input id="currentPassword" type="password" autoComplete="current-password"
                               {...describedBy("currentPassword", errors.currentPassword?.message)} {...register("currentPassword")} />
                    </Field>
                    <Field id="newPassword" label="New password" error={errors.newPassword?.message} hint="At least 8 characters.">
                        <Input id="newPassword" type="password" autoComplete="new-password"
                               {...describedBy("newPassword", errors.newPassword?.message, true)} {...register("newPassword")} />
                    </Field>
                    <Field id="confirmPassword" label="Confirm new password" error={errors.confirmPassword?.message}>
                        <Input id="confirmPassword" type="password" autoComplete="new-password"
                               {...describedBy("confirmPassword", errors.confirmPassword?.message)} {...register("confirmPassword")} />
                    </Field>
                    <FormMessage message={message} />
                    <Button type="submit" disabled={!hydrated || isSubmitting} className="justify-self-start">
                        {isSubmitting ? "Changing…" : "Change password"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
