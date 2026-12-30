import { jest } from "@jest/globals"

jest.unstable_mockModule("@src/config", () => ({
    default: {
        api: { url: "http://api.test" },
        auth: { storageKey: "login-test-token" },
        breakpoints: {
            shellPx: 1024,
            shellDesktopMediaQuery: "(min-width: 1024px)",
        },
        navigation: { items: [] },
        storage: { key: "snap" },
    },
}))

const { loginWithPassword } = await import("@src/auth/login")
const { getAuthToken, clearAuthToken } = await import("@src/auth/tokenStorage")

describe("loginWithPassword", () => {
    afterEach(() => {
        clearAuthToken()
        jest.restoreAllMocks()
    })

    it("stores a token on success", async () => {
        jest.spyOn(globalThis, "fetch").mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => ({ ok: true, token: "jwt.token.here" }),
        } as Response)

        const result = await loginWithPassword("julnik", "secret")

        expect(result).toEqual({ ok: true })
        expect(getAuthToken()).toBe("jwt.token.here")
        expect(globalThis.fetch).toHaveBeenCalledWith(
            "http://api.test/auth/login",
            expect.objectContaining({ method: "POST" }),
        )
    })

    it("maps API errors to a message", async () => {
        jest.spyOn(globalThis, "fetch").mockResolvedValue({
            ok: false,
            status: 401,
            json: async () => ({ error: "invalid credentials" }),
        } as Response)

        const result = await loginWithPassword("julnik", "nope")

        expect(result).toEqual({ ok: false, error: "invalid credentials" })
    })

    it("surfaces network failures", async () => {
        jest.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"))

        const result = await loginWithPassword("julnik", "secret")

        expect(result).toEqual({
            ok: false,
            error: "Could not reach the server",
        })
    })

    it("rejects a success body without a token", async () => {
        jest.spyOn(globalThis, "fetch").mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => ({ ok: true }),
        } as Response)

        const result = await loginWithPassword("julnik", "secret")

        expect(result).toEqual({
            ok: false,
            error: "Login response did not include a token",
        })
    })

    it("falls back when the error body is not JSON", async () => {
        jest.spyOn(globalThis, "fetch").mockResolvedValue({
            ok: false,
            status: 500,
            json: async () => {
                throw new Error("bad json")
            },
        } as unknown as Response)

        const result = await loginWithPassword("julnik", "secret")

        expect(result).toEqual({ ok: false, error: "Login failed" })
    })
})

describe("loginWithPassword without API URL", () => {
    it("reports missing API configuration", async () => {
        jest.resetModules()
        jest.unstable_mockModule("@src/config", () => ({
            default: {
                api: { url: "" },
                auth: { storageKey: "login-test-token" },
                breakpoints: {
                    shellPx: 1024,
                    shellDesktopMediaQuery: "(min-width: 1024px)",
                },
                navigation: { items: [] },
                storage: { key: "snap" },
            },
        }))

        const { loginWithPassword: loginWithoutBase } = await import(
            "@src/auth/login",
        )

        const result = await loginWithoutBase("julnik", "secret")

        expect(result).toEqual({
            ok: false,
            error: "API URL is not configured",
        })
    })
})