type JwtPayload = {
    exp?: number
    sub?: string
}

export function decodeJwtPayload(token: string): JwtPayload | undefined {
    const parts = token.split(".")

    if (parts.length !== 3)
        return undefined

    try {
        const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/")
        const padded =
            base64 + "=".repeat((4 - (base64.length % 4)) % 4)
        const json = atob(padded)

        return JSON.parse(json) as JwtPayload
    } catch {
        return undefined
    }
}

export function isAccessTokenValid(token: string | undefined): boolean {
    if (!token)
        return false

    const payload = decodeJwtPayload(token)

    if (!payload?.exp)
        return false

    const nowSec = Math.floor(Date.now() / 1000)

    return payload.exp > nowSec
}