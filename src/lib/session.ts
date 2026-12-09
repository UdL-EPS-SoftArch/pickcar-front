// Session settings shared by the route handlers in src/app/api/ and the HAL client.
// The cookie is httpOnly: browser code never sees the credentials (#8).

/** Cookie with the backend Authorization value, set by POST /api/auth/login */
export const SESSION_COOKIE = "MYAPP_AUTH";

/** Session length: the user logs in again after 8 hours */
export const SESSION_MAX_AGE = 8 * 60 * 60;

export const SESSION_COOKIE_OPTIONS = {
    httpOnly: true,
    // Browsers also accept Secure cookies on http://localhost, so dev and E2E work
    secure: true,
    sameSite: "strict",
    path: "/",
} as const;

/** Browser calls to the backend go through this route handler, which adds the cookie */
export const BACKEND_PROXY_PATH = "/api/backend";

/** Sent by anonymousAuthProvider so the proxy does not attach the session cookie */
export const ANONYMOUS_HEADER = "x-pickcar-anonymous";
