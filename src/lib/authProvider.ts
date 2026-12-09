import { SESSION_COOKIE } from "@/lib/session";

/**
 * How a service authenticates its backend calls.
 * - Server code (Server Components, route handlers) reads the cookie and sends it as Authorization.
 * - Browser code cannot read the cookie (httpOnly, #8): the HAL client sends its calls to
 *   /api/backend, and that route handler adds the credentials on the server.
 */
export type AuthProvider = {
    /** Authorization header for a direct backend call, or null to send none */
    getAuth(): Promise<string | null>;
    /** "session": browser call through /api/backend with the session cookie. "anonymous": never send credentials */
    mode?: "session" | "anonymous";
};

/** For Server Components and route handlers */
export const serverAuthProvider: AuthProvider = {
    async getAuth() {
        const { cookies } = await import("next/headers");
        const cookieStore = await cookies();
        return cookieStore.get(SESSION_COOKIE)?.value ?? null;
    },
};

/**
 * Sends no credentials. Use it for endpoints that only accept anonymous users,
 * like POST /users (registration): a leftover session would make them fail.
 */
export const anonymousAuthProvider: AuthProvider = {
    mode: "anonymous",
    async getAuth() {
        return null;
    },
};

/**
 * For Client Components. Holds no credentials: the session cookie is httpOnly and
 * is added by the /api/backend route handler.
 */
export function clientAuthProvider(): AuthProvider {
    return {
        mode: "session",
        async getAuth() {
            return null;
        },
    };
}
