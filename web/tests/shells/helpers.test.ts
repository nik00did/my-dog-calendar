import { getPrimaryNavItems } from "@src/shells/helpers.ts"

describe("getPrimaryNavItems", () => {
    it("marks the home path as an exact match", () => {
        const items = getPrimaryNavItems()

        expect(items).toHaveLength(4)
        expect(items[0]).toMatchObject({
            id: "home",
            path: "/",
            end: true,
        })
        expect(items.slice(1).every((item) => item.end === false)).toBe(true)
    })
})
