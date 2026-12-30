import { apiBaseUrl } from "./helpers.ts"
import { setAuthToken } from "./tokenStorage.ts"

export type LoginResult =
    | { ok: true }
    | { ok: false; error: string }

export async function loginWithPassword(
    username: string,
    password: string,
): Promise<LoginResult> {
    const base = apiBaseUrl()

    if (!base) {
        return {
            ok: false,
            error: "API URL is not configured",
        }
    }

    let response: Response

    try {
        response = await fetch(`${base}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password }),
        })
    } catch {
        return {
            ok: false,
            error: "Could not reach the server",
        }
    }

    let body: unknown

    try {
        body = await response.json()
    } catch {
        body = undefined
    }

    if (!response.ok) {
        const message =
            typeof body === "object" &&
            body !== null &&
            typeof (body as { error?: unknown }).error === "string"
                ? (body as { error: string }).error
                : "Login failed"

        return { ok: false, error: message }
    }

    const token =
        typeof body === "object" &&
        body !== null &&
        typeof (body as { token?: unknown }).token === "string"
            ? (body as { token: string }).token
            : undefined

    if (!token) 
        return { ok: false, error: "Login response did not include a token" }
    

    setAuthToken(token)

    return { ok: true }
}