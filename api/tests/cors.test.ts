import { isAllowedOrigin, parseWebOrigins } from "../src/cors.js"

describe("parseWebOrigins", (): void => {
    it("returns an empty list when unset or blank", (): void => {
        expect(parseWebOrigins(undefined)).toEqual([])
        expect(parseWebOrigins("")).toEqual([])
        expect(parseWebOrigins("   ")).toEqual([])
    })

    it("splits a comma list and trims entries", (): void => {
        expect(
            parseWebOrigins("https://example.com, https://other.test,"),
        ).toEqual(["https://example.com", "https://other.test"])
    })
})

describe("isAllowedOrigin", (): void => {
    it("allows missing Origin (non-browser clients)", (): void => {
        expect(isAllowedOrigin(undefined)).toBe(true)
    })

    it("allows local Vite http origins on 5173-5199", (): void => {
        expect(isAllowedOrigin("http://localhost:5173")).toBe(true)
        expect(isAllowedOrigin("http://localhost:5199")).toBe(true)
        expect(isAllowedOrigin("http://127.0.0.1:5173")).toBe(true)
    })

    it("rejects non-Vite local origins", (): void => {
        expect(isAllowedOrigin("http://localhost")).toBe(false)
        expect(isAllowedOrigin("http://localhost:5200")).toBe(false)
        expect(isAllowedOrigin("https://localhost:5173")).toBe(false)
        expect(isAllowedOrigin("http://example.com:5173")).toBe(false)
        expect(isAllowedOrigin("not-a-url")).toBe(false)
    })

    it("allows origins listed in WEB_ORIGINS", (): void => {
        const previous = process.env.WEB_ORIGINS
        process.env.WEB_ORIGINS = "https://app.example"

        try {
            expect(isAllowedOrigin("https://app.example")).toBe(true)
            expect(isAllowedOrigin("https://other.example")).toBe(false)
        } finally {
            if (previous === undefined)
                delete process.env.WEB_ORIGINS
            else
                process.env.WEB_ORIGINS = previous
        }
    })
})
