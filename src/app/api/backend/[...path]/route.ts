import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { API_BASE_URL } from "@/api/halClient";
import { ANONYMOUS_HEADER, SESSION_COOKIE } from "@/lib/session";

/**
 * Forwards browser calls to the backend and adds the httpOnly session cookie as the
 * Authorization header (#8). The HAL client uses it automatically in Client Components:
 * /api/backend/users/3 -> {API_BASE_URL}/users/3.
 */

// Request headers the browser may pass on. Everything else (cookies included) stays here.
const FORWARDED_REQUEST_HEADERS = ["accept", "content-type", "x-current-password"];
const FORWARDED_RESPONSE_HEADERS = ["content-type"];

type Context = { params: Promise<{ path: string[] }> };

async function forward(request: NextRequest, { params }: Context): Promise<Response> {
    // The cookie is SameSite=Strict already; also refuse writes coming from another site
    const origin = request.headers.get("origin");
    if (request.method !== "GET" && origin && new URL(origin).host !== request.headers.get("host")) {
        return NextResponse.json({ message: "Cross-site request refused" }, { status: 403 });
    }

    const { path } = await params;
    const url = `${API_BASE_URL}/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`;

    const headers = new Headers();
    for (const name of FORWARDED_REQUEST_HEADERS) {
        const value = request.headers.get(name);
        if (value) headers.set(name, value);
    }
    const authorization = (await cookies()).get(SESSION_COOKIE)?.value;
    if (authorization && !request.headers.has(ANONYMOUS_HEADER)) {
        headers.set("authorization", authorization);
    }

    const body = request.method === "GET" || request.method === "HEAD" ? undefined : await request.arrayBuffer();

    let res: Response;
    try {
        res = await fetch(url, {
            method: request.method,
            headers,
            body: body && body.byteLength > 0 ? body : undefined,
            cache: "no-store",
            redirect: "manual",
        });
    } catch {
        return NextResponse.json({ message: "Server error, try again later" }, { status: 502 });
    }

    const responseHeaders = new Headers();
    for (const name of FORWARDED_RESPONSE_HEADERS) {
        const value = res.headers.get(name);
        if (value) responseHeaders.set(name, value);
    }
    const responseBody = res.status === 204 || request.method === "HEAD" ? null : await res.arrayBuffer();
    return new Response(responseBody, { status: res.status, headers: responseHeaders });
}

export const GET = forward;
export const POST = forward;
export const PUT = forward;
export const PATCH = forward;
export const DELETE = forward;
