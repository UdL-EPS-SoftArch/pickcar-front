import type { Metadata } from "next";
import RegisterForm from "./register-form";

export const metadata: Metadata = {
    title: "Create your account",
};

export default function RegisterPage() {
    return (
        <main className="flex min-h-screen items-start justify-center bg-mist px-4 py-12 sm:py-16">
            <RegisterForm />
        </main>
    );
}
