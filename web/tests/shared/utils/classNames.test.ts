import { joinClassNames } from "@src/shared/utils"

describe("joinClassNames", () => {
    it("joins truthy class names with spaces", () => {
        expect(joinClassNames("a", "b", "c")).toBe("a b c")
    })

    it("skips empty, false, null, and undefined parts", () => {
        expect(joinClassNames("a", false, null, undefined, "", "b")).toBe("a b")
    })

    it("returns an empty string when nothing is kept", () => {
        expect(joinClassNames()).toBe("")
        expect(joinClassNames(false, null, undefined, "")).toBe("")
    })
})
