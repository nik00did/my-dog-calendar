import { decodeJwtPayload, isAccessTokenValid } from "@src/auth/jwt"

function fakeJwt(payload: Record<string, unknown>): string {
    const header = btoa(JSON.stringify({ alg: "HS256" }))
    const body = btoa(JSON.stringify(payload))

    return `${header}.${body}.signature`
}

describe("jwt helpers", () => {
    it("decodes a JWT payload", () => {
        expect(decodeJwtPayload(fakeJwt({ sub: "owner", exp: 9_999_999_999 }))).toEqual({
            sub: "owner",
            exp: 9_999_999_999,
        })
    })

    it("rejects malformed tokens", () => {
        expect(decodeJwtPayload("not-a-jwt")).toBeUndefined()
        expect(decodeJwtPayload("a.b")).toBeUndefined()
        expect(decodeJwtPayload("a.!!!.c")).toBeUndefined()
    })

    it("validates expiry against the current time", () => {
        const future = Math.floor(Date.now() / 1000) + 3600
        const past = Math.floor(Date.now() / 1000) - 10

        expect(isAccessTokenValid(fakeJwt({ exp: future }))).toBe(true)
        expect(isAccessTokenValid(fakeJwt({ exp: past }))).toBe(false)
        expect(isAccessTokenValid(undefined)).toBe(false)
        expect(isAccessTokenValid(fakeJwt({}))).toBe(false)
    })
})