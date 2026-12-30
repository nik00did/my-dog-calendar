import config from "@src/config"
import { isAccessTokenValid } from "./jwt.ts"
import { clearAuthToken, getAuthToken } from "./tokenStorage.ts"

export function isAuthRequired(): boolean {
    return config.api.url.length > 0
}

export function loginRedirectPath(fromPath: string): string {
    const from =
        fromPath.length > 0 && fromPath !== "/login"
            ? fromPath
            : "/"

    return `/login?from=${encodeURIComponent(from)}`
}

export function ensureValidSession(): boolean {
    const token = getAuthToken()

    if (isAccessTokenValid(token))
        return true

    clearAuthToken()

    return false
}

export function apiBaseUrl(): string {
    return config.api.url.replace(/\/$/, "")
}