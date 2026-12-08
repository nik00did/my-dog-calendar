import {
    DEFAULT_THEME_ID,
    isThemeId,
    THEME_IDS,
} from "@src/theme/theme.ts"

describe("theme", () => {
    it("exposes light-glass as the default theme", () => {
        expect(DEFAULT_THEME_ID).toBe("light-glass")
        expect(THEME_IDS).toContain("light-glass")
    })

    it("validates theme ids", () => {
        expect(isThemeId("light-glass")).toBe(true)
        expect(isThemeId("dark")).toBe(false)
    })
})
