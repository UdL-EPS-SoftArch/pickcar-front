import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { UsersService } from "@/api/userApi";
import { serverAuthProvider } from "@/lib/authProvider";
import { loginUrl, PATH_HEADER } from "@/lib/access";
import { Role, User } from "@/types/user";

/**
 * Call at the top of an area layout. Sends anonymous users (or invalid credentials)
 * to the login page and users with another role to /forbidden.
 * UX only: the backend still enforces access on every request.
 */
export async function requireRole(role: Role | "ANY"): Promise<User> {
    // Set by src/proxy.ts, so the login page can send the user back here
    const path = (await headers()).get(PATH_HEADER) ?? "/";

    let user: User | null = null;
    try {
        user = await new UsersService(serverAuthProvider).getCurrentUser();
    } catch {
        // Wrong or expired credentials behave as logged out
    }
    if (!user) redirect(loginUrl(path));
    if (role !== "ANY" && user.role !== role) redirect("/forbidden");
    return user;
}
