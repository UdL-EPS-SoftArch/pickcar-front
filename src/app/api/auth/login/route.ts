import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { UsersService } from "@/api/userApi";
import { isApiError } from "@/api/apiError";
import { loginSchema } from "@/lib/validation";
import { SESSION_COOKIE, SESSION_COOKIE_OPTIONS, SESSION_MAX_AGE } from "@/lib/session";

/**
 * POST { email, password }. Checks the credentials against the backend (/identity) and
 * stores them in an httpOnly cookie, so browser code never sees them (#8).
 * Answers 200 { role, status }, 401 for wrong credentials, 502 if the backend is down.
 */
export async function POST(request: Request) {
    const parsed = loginSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
        return NextResponse.json({ message: "Email and password are required" }, { status: 400 });
    }

    const { email, password } = parsed.data;
    // Basic auth until the backend moves to JWT (pickcar-API #168): then store the token here instead
    const authorization = `Basic ${Buffer.from(`${email}:${password}`).toString("base64")}`;

    try {
        const user = await new UsersService({ getAuth: async () => authorization }).getCurrentUser();
        if (!user) return NextResponse.json({ message: "Email or password incorrect" }, { status: 401 });

        (await cookies()).set(SESSION_COOKIE, authorization, { ...SESSION_COOKIE_OPTIONS, maxAge: SESSION_MAX_AGE });
        return NextResponse.json({ role: user.role, status: user.status });
    } catch (error) {
        const status = isApiError(error) ? error.status : 502;
        return NextResponse.json({ message: "Could not sign in right now" }, { status: status === 401 ? 401 : 502 });
    }
}
