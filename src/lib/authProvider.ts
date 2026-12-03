
export type AuthProvider = {
    getAuth(): Promise<string | null>;
};

export const serverAuthProvider: AuthProvider = {
    async getAuth() {
        const { cookies } = await import("next/headers");
        const cookieStore = await cookies();
        return cookieStore.get("MYAPP_AUTH")?.value ?? null;
    },
};

/**
 * Sends no credentials. Use it for endpoints that only accept anonymous users,
 * like POST /users (registration): a leftover cookie would make them fail.
 */
export const anonymousAuthProvider: AuthProvider = {
    async getAuth() {
        return null;
    },
};

export function clientAuthProvider(): AuthProvider {
    return {
        async getAuth() {
            const cookie = document.cookie.match(/MYAPP_AUTH=([^;]+)/)?.[1];
            if (cookie) return decodeURIComponent(cookie);

            return localStorage.getItem("MYAPP_AUTH") ?? null;
        },
    };
}
