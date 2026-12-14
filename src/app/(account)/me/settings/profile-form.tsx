"use client";

import { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/app/components/authentication";
import { UsersService } from "@/api/userApi";
import { isApiError } from "@/api/apiError";
import { clientAuthProvider } from "@/lib/authProvider";
import { applyApiFieldErrors, userProfileSchema, type UserProfileInput, type UserProfileValues } from "@/lib/validation";
import { getUserId, type User } from "@/types/user";
import { describedBy, Field, FormMessage } from "./form-parts";

const SERVER_FIELDS = ["fullName", "phone"] as const;

/** Full name and phone. The email is the login, so it cannot be changed here */
export function ProfileForm() {
    const { user, isLoading } = useAuth();
    if (isLoading || !user) {
        return <Card className="h-64 animate-pulse" aria-hidden="true" />;
    }
    // Keyed by user only: after a save the inputs already hold the saved values, and
    // remounting would also drop the "Profile saved" message
    return <ProfileFormFields key={user.uri ?? user.email} user={user} />;
}

function ProfileFormFields({ user }: { user: User }) {
    const { refresh } = useAuth();
    const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);
    const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<UserProfileInput, unknown, UserProfileValues>({
        resolver: zodResolver(userProfileSchema),
        defaultValues: { fullName: user.fullName ?? "", phone: user.phone ?? "" },
    });

    const onSubmit: SubmitHandler<UserProfileValues> = async (values) => {
        setMessage(null);
        const id = getUserId(user);
        if (!id) return;
        try {
            await new UsersService(clientAuthProvider()).updateUser(id, values);
            // Reload the session so the header shows the new name
            await refresh();
            setMessage({ kind: "success", text: "Profile saved" });
        } catch (error) {
            if (isApiError(error) && applyApiFieldErrors(error, setError, SERVER_FIELDS)) return;
            setMessage({ kind: "error", text: isApiError(error) ? error.message : "Could not save the profile, try again later" });
        }
    };

    return (
        <Card>
            <CardHeader><CardTitle>Profile</CardTitle></CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} noValidate aria-label="Profile" className="grid gap-4">
                    <Field id="email" label="Email" hint="Your email is your login and cannot be changed.">
                        <Input id="email" type="email" value={user.email} readOnly disabled {...describedBy("email", undefined, true)} />
                    </Field>
                    <Field id="fullName" label="Full name" error={errors.fullName?.message}>
                        <Input id="fullName" autoComplete="name" {...describedBy("fullName", errors.fullName?.message)} {...register("fullName")} />
                    </Field>
                    <Field id="phone" label="Phone" error={errors.phone?.message}>
                        <Input id="phone" type="tel" autoComplete="tel" {...describedBy("phone", errors.phone?.message)} {...register("phone")} />
                    </Field>
                    <FormMessage message={message} />
                    <Button type="submit" disabled={isSubmitting} className="justify-self-start">
                        {isSubmitting ? "Saving…" : "Save profile"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
