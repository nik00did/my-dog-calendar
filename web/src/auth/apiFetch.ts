import {
    resolveAppUrl,
    stripRouterBasename,
} from "@src/routing"
import { apiBaseUrl, loginRedirectPath } from "./helpers.ts"
import { assignWindowLocation } from "./navigation.ts"
import { clearAuthToken, getAuthToken } from "./tokenStorage.ts"

export function redirectToLoginAfterUnauthorized(): void {
    clearAuthToken()
    const from = stripRouterBasename(
        window.location.pathname + window.location.search,
    )
    const target = loginRedirectPath(from)

    assignWindowLocation(resolveAppUrl(target))
}

export async function apiFetch(
    path: string,
    init: RequestInit = {},
): Promise<Response> {
    const base = apiBaseUrl()

    if (!base)
        throw new Error("API URL is not configured")

    const headers = new Headers(init.headers)
    const token = getAuthToken()

    if (token)
        headers.set("Authorization", `Bearer ${token}`)

    const response = await fetch(`${base}${path}`, {
        ...init,
        headers,
    })

    if (response.status === 401)
        redirectToLoginAfterUnauthorized()

    return response
}

export function authorizationHeader(): Record<string, string> | undefined {
    const token = getAuthToken()

    if (!token)
        return undefined

    return { Authorization: `Bearer ${token}` }
}