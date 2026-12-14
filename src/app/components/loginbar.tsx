"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Settings, UserRound } from "lucide-react";
import { useAuth } from "@/app/components/authentication";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { displayName, getUserId } from "@/types/user";

/** Login/Register buttons when logged out, user menu when logged in */
export default function Loginbar() {
    const router = useRouter();
    // The session is loaded once by AuthProvider
    const { user, setUser, isLoading } = useAuth();

    async function logout() {
        // The cookie is httpOnly, so only the server can delete it
        await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
        setUser(null);
        router.push("/");
        // Drop server-rendered pages of the old session from the client router cache
        router.refresh();
    }

    if (isLoading) {
        return <div className="h-8 w-32" aria-hidden="true" />;
    }

    if (!user) {
        // Below md these live in the mobile menu
        return (
            <div className="hidden md:flex items-center gap-2">
                <Button asChild variant="ghost" size="sm">
                    <Link href="/login">Login</Link>
                </Button>
                <Button asChild size="sm">
                    <Link href="/register">Register</Link>
                </Button>
            </div>
        );
    }

    const name = displayName(user);
    const initial = name.charAt(0).toUpperCase();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" data-testid="current-user" aria-label={`User menu for ${name}`}
                        className="gap-2 px-2">
                    <span aria-hidden="true"
                          className="flex size-7 items-center justify-center rounded-lg bg-secondary text-secondary-foreground text-sm font-semibold">
                        {initial}
                    </span>
                    <span className="hidden sm:inline max-w-40 truncate font-medium">{name}</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                    <p className="truncate font-medium">{name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                    <Link href={`/users/${getUserId(user)}`}><UserRound /> My profile</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link href="/me/settings"><Settings /> Settings</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={logout}>
                    <LogOut /> Logout
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
