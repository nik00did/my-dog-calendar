import api, { trimViteEnvValue } from "@src/config/api"

describe("config api", () => {
    it("exposes the API URL from static Vite env in tests", () => {
        expect(api.url).toBe("")
    })

    it("trims vite env string values", () => {
        expect(trimViteEnvValue(undefined)).toBe("")
        expect(trimViteEnvValue("  http://localhost:3000  ")).toBe(
            "http://localhost:3000",
        )
    })
})