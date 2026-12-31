import {
    resolveAppUrl,
    routerBasename,
    stripRouterBasename,
} from "@src/routing"

describe("appPath", () => {
    it("uses an empty basename when BASE_URL is root", () => {
        expect(routerBasename()).toBe("")
        expect(stripRouterBasename("/calendar")).toBe("/calendar")
        expect(resolveAppUrl("/login")).toBe("/login")
    })

    it("handles GitHub Pages project-site prefix", () => {
        const base = "/my-dog-calendar"

        expect(stripRouterBasename(`${base}/calendar`, base)).toBe("/calendar")
        expect(stripRouterBasename(base, base)).toBe("/")
        expect(stripRouterBasename("/calendar", base)).toBe("/calendar")
        expect(resolveAppUrl("/login?from=%2F", base)).toBe(
            `${base}/login?from=%2F`,
        )
    })
})