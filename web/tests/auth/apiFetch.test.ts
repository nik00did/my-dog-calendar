import { jest } from "@jest/globals"

const assignWindowLocation = jest.fn()

jest.unstable_mockModule("@src/config", () => ({
    default: {
        api: { url: "http://api.test" },
        auth: { storageKey: "api-fetch-token" },
        breakpoints: {
            shellPx: 1024,
            shellDesktopMediaQuery: "(min-width: 1024px)",
        },
        navigation: { items: [] },
        storage: { key: "snap" },
    },
}))

jest.unstable_mockModule("@src/auth/navigation", () => ({
    assignWindowLocation,
}))

const { apiFetch, authorizationHeader, redirectToLoginAfterUnauthorized } =
    await import("@src/auth/apiFetch")
const { setAuthToken, clearAuthToken, getAuthToken } = await import(
    "@src/auth/tokenStorage",
)

describe("apiFetch", () => {
    afterEach(() => {
        clearAuthToken()
        assignWindowLocation.mockReset()
        jest.restoreAllMocks()
    })

    it("adds Authorization when a token is stored", async () => {
        setAuthToken("abc.def.ghi")
        const fetchMock = jest.spyOn(globalThis, "fetch").mockResolvedValue({
            ok: true,
            status: 200,
        } as Response)

        await apiFetch("/snapshot")

        const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
        const headers = new Headers(init.headers)

        expect(headers.get("Authorization")).toBe("Bearer abc.def.ghi")
        expect(authorizationHeader()).toEqual({
            Authorization: "Bearer abc.def.ghi",
        })
    })

    it("omits Authorization when there is no token", () => {
        expect(authorizationHeader()).toBeUndefined()
    })

    it("redirects to login after a 401 response", async () => {
        setAuthToken("abc.def.ghi")
        window.history.pushState({}, "", "/calendar")

        jest.spyOn(globalThis, "fetch").mockResolvedValue({
            ok: false,
            status: 401,
        } as Response)

        await apiFetch("/snapshot")

        expect(getAuthToken()).toBeUndefined()
        expect(assignWindowLocation).toHaveBeenCalledWith(
            "/login?from=%2Fcalendar",
        )
    })

    it("redirectToLoginAfterUnauthorized clears the token", () => {
        setAuthToken("abc.def.ghi")
        window.history.pushState({}, "", "/?tab=1")

        redirectToLoginAfterUnauthorized()

        expect(getAuthToken()).toBeUndefined()
        expect(assignWindowLocation).toHaveBeenCalledWith(
            "/login?from=%2F%3Ftab%3D1",
        )
    })

    it("throws when the API URL is not configured", async () => {
        jest.resetModules()
        jest.unstable_mockModule("@src/config", () => ({
            default: {
                api: { url: "" },
                auth: { storageKey: "api-fetch-token" },
                breakpoints: {
                    shellPx: 1024,
                    shellDesktopMediaQuery: "(min-width: 1024px)",
                },
                navigation: { items: [] },
                storage: { key: "snap" },
            },
        }))
        jest.unstable_mockModule("@src/auth/navigation", () => ({
            assignWindowLocation: jest.fn(),
        }))

        const { apiFetch: fetchWithoutBase } = await import("@src/auth/apiFetch")

        await expect(fetchWithoutBase("/snapshot")).rejects.toThrow(
            "API URL is not configured",
        )
    })
})