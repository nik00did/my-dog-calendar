import {
    apiBaseUrl,
    ensureValidSession,
    isAuthRequired,
    loginRedirectPath,
} from "@src/auth/helpers"
import { setAuthToken } from "@src/auth/tokenStorage"

function fakeJwt(payload: Record<string, unknown>): string {
    const header = btoa(JSON.stringify({ alg: "HS256" }))
    const body = btoa(JSON.stringify(payload))

    return `${header}.${body}.signature`
}

describe("auth helpers", () => {
    it("requires auth only when an API URL is configured", () => {
        expect(isAuthRequired()).toBe(false)
    })

    it("builds login redirect paths", () => {
        expect(loginRedirectPath("/calendar")).toBe(
            "/login?from=%2Fcalendar",
        )
        expect(loginRedirectPath("/login")).toBe("/login?from=%2F")
        expect(loginRedirectPath("")).toBe("/login?from=%2F")
    })

    it("normalizes the configured API base URL", () => {
        expect(apiBaseUrl()).toBe("")
    })

    it("ensureValidSession clears expired tokens", () => {
        const past = Math.floor(Date.now() / 1000) - 5

        setAuthToken(fakeJwt({ exp: past }))
        expect(ensureValidSession()).toBe(false)

        const future = Math.floor(Date.now() / 1000) + 3600

        setAuthToken(fakeJwt({ exp: future }))
        expect(ensureValidSession()).toBe(true)
    })
})