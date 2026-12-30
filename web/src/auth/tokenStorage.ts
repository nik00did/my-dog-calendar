import config from "@src/config"

export function getAuthToken(): string | undefined {
    const token = localStorage.getItem(config.auth.storageKey)?.trim()

    return token ? token : undefined
}

export function setAuthToken(token: string): void {
    localStorage.setItem(config.auth.storageKey, token)
}

export function clearAuthToken(): void {
    localStorage.removeItem(config.auth.storageKey)
}