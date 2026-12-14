import { cookies } from "next/headers";
import { SESSION_COOKIE, SESSION_COOKIE_OPTIONS } from "@/lib/session";

/** POST: deletes the session cookie. Browser code cannot do it because the cookie is httpOnly */
export async function POST() {
    (await cookies()).set(SESSION_COOKIE, "", { ...SESSION_COOKIE_OPTIONS, maxAge: 0 });
    return new Response(null, { status: 204 });
}
