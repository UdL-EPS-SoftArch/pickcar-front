import { Role } from "@/types/user";

// Which role each area needs (README → "Access rules"). Kept free of server-only
// imports so proxy.ts can use it too. Must agree with the matcher in src/proxy.ts.
// "ANY" = any logged-in user. The first matching prefix wins, so specific paths go first.
export type AreaRole = Role | "ANY";

const AREAS: { prefix: string; role: AreaRole }[] = [
    // Account settings for every role (#18), inside the driver's /me prefix
    { prefix: "/me/settings", role: "ANY" },
    { prefix: "/admin", role: "ADMIN" },
    { prefix: "/company", role: "COMPANY_STAFF" },
    { prefix: "/me", role: "DRIVER" },
    { prefix: "/search", role: "DRIVER" },
    { prefix: "/vehicles", role: "DRIVER" },
    { prefix: "/booking", role: "DRIVER" },
];

// Pages inside a protected prefix that anyone can open. Put their page.tsx under (public)/
// so they skip the area layout, e.g. src/app/(public)/company/register/page.tsx (#31).
const PUBLIC_PATHS = ["/company/register"];

/** Request header with the path being opened: set by src/proxy.ts, read by requireRole() */
export const PATH_HEADER = "x-pickcar-path";

const under = (pathname: string, prefix: string) => pathname === prefix || pathname.startsWith(`${prefix}/`);

/** Role needed to open a path ("ANY" = just logged in), or null if it is public */
export function requiredRole(pathname: string): AreaRole | null {
    if (PUBLIC_PATHS.some((path) => under(pathname, path))) return null;
    return AREAS.find(({ prefix }) => under(pathname, prefix))?.role ?? null;
}

/**
 * Turns a ?next= value into a path on this site, or null.
 * Rejects absolute URLs, protocol-relative ones (//evil.com) and backslash tricks (/\evil.com).
 */
export function safeNextPath(next: string | null | undefined): string | null {
    if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return null;
    const base = "http://pickcar.invalid";
    try {
        const url = new URL(next, base);
        if (url.origin !== base) return null;
        return `${url.pathname}${url.search}${url.hash}`;
    } catch {
        return null;
    }
}

/** Login page that sends the user back to `path` afterwards */
export function loginUrl(path: string): string {
    const next = safeNextPath(path);
    return next && next !== "/" ? `/login?next=${encodeURIComponent(next)}` : "/login";
}

// Page each role lands on after login (README → "Routes by Role")
const HOME_BY_ROLE: Record<Role, string> = {
    DRIVER: "/search",
    COMPANY_STAFF: "/company/bookings",
    ADMIN: "/admin",
};

/** Where to go after login when there is no ?next= */
export function homeFor(role: Role | null | undefined): string {
    return role ? HOME_BY_ROLE[role] : "/";
}
