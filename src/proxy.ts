import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { loginUrl, PATH_HEADER, requiredRole } from "@/lib/access";

// Only checks that there are credentials. Whether they are valid and have the
// right role is checked by the area layouts against /identity.
export function proxy(request: NextRequest) {
    const { pathname, search } = request.nextUrl;
    const path = `${pathname}${search}`;

    if (requiredRole(pathname) && !request.cookies.get("MYAPP_AUTH")?.value) {
        return NextResponse.redirect(new URL(loginUrl(path), request.url));
    }

    const headers = new Headers(request.headers);
    headers.set(PATH_HEADER, path);
    return NextResponse.next({ request: { headers } });
}

export const config = {
    // Same prefixes as AREAS in src/lib/access.ts (the matcher must be a constant)
    matcher: [
        "/admin/:path*",
        "/company/:path*",
        "/me/:path*",
        "/search/:path*",
        "/vehicles/:path*",
        "/booking/:path*",
    ],
};
