import type { Metadata } from "next";
import { ProfileForm } from "./profile-form";
import { PasswordForm } from "./password-form";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
    return (
        <div className="space-y-8">
            <h1 className="font-display text-2xl font-semibold">Settings</h1>
            <ProfileForm />
            <PasswordForm />
        </div>
    );
}
