import { localDateKey } from "@src/shared/utils"

describe("localDateKey", () => {
    it("formats a local calendar day as YYYY-MM-DD", () => {
        expect(localDateKey(new Date(2026, 4, 6, 15, 30))).toBe("2026-05-06")
        expect(localDateKey(new Date(2026, 0, 2))).toBe("2026-01-02")
    })
})
