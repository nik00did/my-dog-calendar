import {
    normalizeRouterBasename,
    resolveAppUrl,
    routerBasename,
    stripPathAfterBase,
    stripRouterBasename,
    viteBaseUrl,
} from "@src/routing"

describe("appPath", () => {
    const originalMetaEnv = import.meta.env

    afterEach(() => {
        Object.defineProperty(import.meta, "env", {
            configurable: true,
            value: originalMetaEnv,
        })
    })

    it("falls back when import.meta.env is unavailable", () => {
        Object.defineProperty(import.meta, "env", {
            configurable: true,
            value: undefined,
        })

        expect(viteBaseUrl()).toBeUndefined()
        expect(routerBasename()).toBe("")
    })

    it("reads base URL objects passed to viteBaseUrl", () => {
        expect(viteBaseUrl({ env: undefined })).toBeUndefined()
        expect(viteBaseUrl({ env: { BASE_URL: "/my-dog-calendar/" } })).toBe(
            "/my-dog-calendar/",
        )
    })

    it("maps an empty stripped suffix to root", () => {
        expect(stripPathAfterBase("", 0)).toBe("/")
        expect(stripPathAfterBase("/foo", 4)).toBe("/")
        expect(stripPathAfterBase("/foo/", 4)).toBe("/")
        expect(stripPathAfterBase("/foo/bar", 4)).toBe("/bar")
    })

    it("normalizes a trailing slash on basename values", () => {
        expect(normalizeRouterBasename("/my-dog-calendar/")).toBe(
            "/my-dog-calendar",
        )
        expect(normalizeRouterBasename(undefined)).toBe("")
    })

    it("uses an empty basename when BASE_URL is root", () => {
        expect(routerBasename()).toBe("")
        expect(stripRouterBasename("/calendar")).toBe("/calendar")
        expect(stripRouterBasename("/calendar", "")).toBe("/calendar")
        expect(resolveAppUrl("/login")).toBe("/login")
        expect(resolveAppUrl("/login", "")).toBe("/login")
    })

    it("handles GitHub Pages project-site prefix", () => {
        const base = "/my-dog-calendar"

        expect(stripRouterBasename(`${base}/calendar`, base)).toBe("/calendar")
        expect(stripRouterBasename(base, base)).toBe("/")
        expect(stripRouterBasename("/calendar", base)).toBe("/calendar")
        expect(resolveAppUrl("/login?from=%2F", base)).toBe(
            `${base}/login?from=%2F`,
        )
        expect(resolveAppUrl("login", base)).toBe(`${base}/login`)
        expect(stripRouterBasename(`${base}/`, base)).toBe("/")
        expect(stripRouterBasename("/foo/", "/foo")).toBe("/")
        expect(stripRouterBasename(`${base}/events`, base)).toBe("/events")
    })
})