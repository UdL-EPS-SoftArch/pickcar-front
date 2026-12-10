"use client";

import React, { useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Role } from "@/types/user";
import { loginSchema, LoginValues } from "@/lib/validation";
import { homeFor, safeNextPath } from "@/lib/access";
import { useHydrated } from "@/lib/use-hydrated";

// One message for unknown email and wrong password, so the form does not reveal which accounts exist
const WRONG_CREDENTIALS = "Email or password incorrect";
// Backend down or failing: not the user's fault
const SERVER_PROBLEM = "Could not sign in right now, try again later";

/** Asks the server to check the credentials and set the httpOnly session cookie (#8) */
async function login(email: string, password: string): Promise<Role | undefined> {
    const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
    });
    if (res.status === 401) throw new Error(WRONG_CREDENTIALS);
    if (!res.ok) throw new Error(SERVER_PROBLEM);
    const { role } = await res.json() as { role?: Role };
    return role;
}

export default function LoginPage() {
    // Submit stays disabled until hydration, so the browser never submits natively (#13)
    const hydrated = useHydrated();
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: "", password: "" },
    });
    const [ errorMessage, setErrorMessage ] = useState<string | null>(null);

    const onSubmit: SubmitHandler<LoginValues> = async (data) => {
        setErrorMessage(null);
        try {
            const role = await login(data.email, data.password);
            // Back to the protected page that sent the user here (only internal paths).
            // Read on submit instead of useSearchParams so the page can stay static.
            const next = safeNextPath(new URLSearchParams(window.location.search).get("next"));
            // Full page load, not router.push: the client router may have cached the redirect
            // to /login that the protected page answered before there was a session
            window.location.assign(next ?? homeFor(role));
        } catch (error) {
            // fetch throws TypeError when the Next.js server cannot be reached
            setErrorMessage(error instanceof Error && error.message === WRONG_CREDENTIALS ? WRONG_CREDENTIALS : SERVER_PROBLEM);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
            <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-between py-16 px-16 bg-white dark:bg-black sm:items-start">
                <div className="flex flex-col items-center w-full gap-6 text-center sm:items-start sm:text-left">
                    <Card className="w-full max-w-md">
                        <CardHeader>
                            <CardTitle>login</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form method="post" onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
                                {errorMessage && ( // Display error message if present
                                    <p role="alert" className="text-sm text-red-600 mt-1">{errorMessage}</p>
                                )}
                                <div>
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        autoComplete="username"
                                        {...register("email")}
                                    />
                                    {errors.email && (
                                        <p className="text-sm text-red-600 mt-1">{errors.email.message}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="password">Password</Label>
                                    <Input
                                        id="password"
                                        type="password"
                                        autoComplete="current-password"
                                        {...register("password")}
                                    />
                                    {errors.password && (
                                        <p className="text-sm text-red-600 mt-1">{errors.password.message}</p>
                                    )}
                                </div>

                                <Button type="submit" className="mt-2" disabled={!hydrated || isSubmitting}>
                                    {isSubmitting ? "logging in..." : "login"}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}
