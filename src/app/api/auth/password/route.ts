import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { UsersService } from "@/api/userApi";
import { isApiError } from "@/api/apiError";
import { changePasswordSchema, CURRENT_PASSWORD_REJECTED } from "@/lib/validation";
import { SESSION_COOKIE, SESSION_COOKIE_OPTIONS, SESSION_MAX_AGE } from "@/lib/session";
import { getUserId } from "@/types/user";

/**
 * POST { currentPassword, newPassword }. Changes the password of the logged-in user and
 * stores the new credentials in the httpOnly cookie, so the session keeps working (#18).
 * It runs on the server because browser code cannot read or rewrite that cookie (#8).
 */
export async function POST(request: Request) {
    const parsed = changePasswordSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
        return NextResponse.json({ message: "Invalid password change" }, { status: 400 });
    }
    const { currentPassword, newPassword } = parsed.data;

    const cookieStore = await cookies();
    const authorization = cookieStore.get(SESSION_COOKIE)?.value;
    const auth = { getAuth: async () => authorization ?? null };
    const service = new UsersService(auth);

    try {
        const user = await service.getCurrentUser();
        const id = getUserId(user);
        if (!user || !id) return NextResponse.json({ message: "You need to sign in" }, { status: 401 });

        await service.changePassword(id, currentPassword, newPassword);

        // Basic auth until the backend moves to JWT (pickcar-API #168)
        const updated = `Basic ${Buffer.from(`${user.email}:${newPassword}`).toString("base64")}`;
        cookieStore.set(SESSION_COOKIE, updated, { ...SESSION_COOKIE_OPTIONS, maxAge: SESSION_MAX_AGE });
        return new Response(null, { status: 204 });
    } catch (error) {
        if (isApiError(error) && error.status === 403) {
            // The backend body only says "Forbidden"; this is the text of its AccessDeniedException
            return NextResponse.json({ message: CURRENT_PASSWORD_REJECTED }, { status: 403 });
        }
        if (isApiError(error) && error.status === 400) {
            return NextResponse.json({ message: error.message, fieldErrors: error.fieldErrors }, { status: 400 });
        }
        return NextResponse.json({ message: "Could not change the password right now" }, { status: 502 });
    }
}
