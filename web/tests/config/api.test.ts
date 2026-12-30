import api, { readViteEnv } from "@src/config/api"

describe("config api", () => {
    it("returns an empty string for missing env values", () => {
        expect(readViteEnv("VITE_MISSING_VAR_XYZ")).toBe("")
        expect(api.url).toBe("")
    })

    it("trims string env values when provided explicitly", () => {
        expect(
            readViteEnv("VITE_API_URL", {
                VITE_API_URL: "  http://localhost:3000  ",
            }),
        ).toBe("http://localhost:3000")
    })
})