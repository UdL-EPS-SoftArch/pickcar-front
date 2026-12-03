"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { useAuth } from "@/app/components/authentication";
import Loginbar from "@/app/components/loginbar";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { isActive, navLinksFor } from "@/lib/navigation";

export default function Navbar() {
    const pathname = usePathname();
    const { user, role, companyRole, isLoading } = useAuth();
    // Avoid flashing the public links while the session loads
    const links = isLoading ? [] : navLinksFor(role, companyRole);

    return (
        <header className="bg-card border-b">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-6">
                <Link href="/" aria-label="Home" className="shrink-0">
                    <Logo />
                </Link>

                <nav aria-label="Main" className="hidden md:flex items-center gap-5">
                    {links.map(({ href, label }) => {
                        const active = isActive(pathname, href);
                        return (
                            <Link
                                key={href}
                                href={href}
                                aria-current={active ? "page" : undefined}
                                className={cn(
                                    "text-sm transition border-b-2 pb-1",
                                    active
                                        ? "text-foreground font-medium border-primary"
                                        : "text-muted-foreground border-transparent hover:text-foreground",
                                )}
                            >
                                {label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="ml-auto flex items-center gap-2">
                    <Loginbar />

                    <Sheet>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
                                <Menu />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="w-72">
                            <SheetHeader>
                                <SheetTitle>Menu</SheetTitle>
                                <SheetDescription className="sr-only">Main navigation</SheetDescription>
                            </SheetHeader>
                            <nav aria-label="Mobile" className="flex flex-col gap-1 px-4">
                                {links.map(({ href, label }) => {
                                    const active = isActive(pathname, href);
                                    return (
                                        <SheetClose asChild key={href}>
                                            <Link
                                                href={href}
                                                aria-current={active ? "page" : undefined}
                                                className={cn(
                                                    "rounded-md px-3 py-2 text-sm",
                                                    active
                                                        ? "bg-accent text-accent-foreground font-medium"
                                                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                                                )}
                                            >
                                                {label}
                                            </Link>
                                        </SheetClose>
                                    );
                                })}
                            </nav>
                            {!isLoading && !user && (
                                <div className="mt-4 flex flex-col gap-2 px-4">
                                    <SheetClose asChild>
                                        <Button asChild variant="outline"><Link href="/login">Login</Link></Button>
                                    </SheetClose>
                                    <SheetClose asChild>
                                        <Button asChild><Link href="/register">Register</Link></Button>
                                    </SheetClose>
                                </div>
                            )}
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
}
