"use client";

import React, { useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/app/components/authentication";
import { deleteCookie, setCookie } from "cookies-next";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { UsersService } from "@/api/userApi";
import { clientAuthProvider } from "@/lib/authProvider";
import { User } from "@/types/user";
import { loginSchema, LoginValues } from "@/lib/validation";
import { homeFor, safeNextPath } from "@/lib/access";
import { isApiError } from "@/api/apiError";

// One message for unknown email and wrong password, so the form does not reveal which accounts exist
const WRONG_CREDENTIALS = "Email or password incorrect";

export default function LoginPage() {
    const { setUser } = useAuth();
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: "", password: "" },
    });
    const [ errorMessage, setErrorMessage ] = useState<string | null>(null);

    async function login(email: string, password: string): Promise<User> {
        setErrorMessage(null);
        const authorization = `Basic ${btoa(`${email}:${password}`)}`;
        setCookie("MYAPP_AUTH", authorization, {
            path: "/",
            secure: true,
            sameSite: "strict",
            httpOnly: false,
        });
        const service = new UsersService(clientAuthProvider());
        const user = await service.getCurrentUser();
        if (!user) throw new Error("Not authenticated");
        setUser(user);
        return user;
    }

    const onSubmit: SubmitHandler<LoginValues> = (data) => {
        login(data.email, data.password).then((user) => {
            // Back to the protected page that sent the user here (only internal paths).
            // Read on submit instead of useSearchParams so the page can stay static.
            const next = safeNextPath(new URLSearchParams(window.location.search).get("next"));
            // Full page load, not router.push: the client router may have cached the redirect
            // to /login that the protected page answered before there was a session
            window.location.assign(next ?? homeFor(user.role));
        }).catch((error) => {
            deleteCookie("MYAPP_AUTH");
            // 401 = wrong credentials. fetch throws TypeError when the backend is down,
            // and other statuses are server problems: neither is the user's fault
            const serverProblem = error instanceof TypeError || (isApiError(error) && error.status !== 401);
            const wrongCredentials = !serverProblem;
            setErrorMessage(wrongCredentials ? WRONG_CREDENTIALS : "Could not sign in right now, try again later");
        });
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
                            <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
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

                                <Button type="submit" className="mt-2" disabled={isSubmitting}>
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
