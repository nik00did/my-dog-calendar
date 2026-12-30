import config from "@src/config"

describe("app config", () => {
    it("exposes Home as the default navigation route", () => {
        expect(config.navigation.items[0]).toMatchObject({
            id: "home",
            path: "/",
            label: "Home",
        })
        expect(config.navigation.items).toHaveLength(4)
    })

    it("exposes a mobile-first shell breakpoint", () => {
        expect(config.breakpoints.shellPx).toBe(1024)
        expect(config.breakpoints.shellDesktopMediaQuery).toBe(
            "(min-width: 1024px)",
        )
    })

    it("exposes the local snapshot storage key", () => {
        expect(config.storage.key).toBe("my-dog-calendar.snapshot")
    })

    it("exposes auth and API config keys", () => {
        expect(config.auth.storageKey).toBe("my-dog-calendar.auth.token")
        expect(config.api.url).toBe("")
    })
})
