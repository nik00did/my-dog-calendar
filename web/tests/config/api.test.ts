import api, {
    readViteApiUrlFrom,
    trimViteEnvValue,
    viteMetaEnv,
} from "@src/config/api"

describe("config api", () => {
    const originalMetaEnv = import.meta.env

    afterEach(() => {
        Object.defineProperty(import.meta, "env", {
            configurable: true,
            value: originalMetaEnv,
        })
    })

    it("exposes the API URL from static Vite env in tests", () => {
        expect(api.url).toBe("")
        expect(api.url).toBe(readViteApiUrlFrom(viteMetaEnv()))
    })

    it("trims vite env string values", () => {
        expect(trimViteEnvValue(undefined)).toBe("")
        expect(trimViteEnvValue("  http://localhost:3000  ")).toBe(
            "http://localhost:3000",
        )
    })

    it("reads API URL values from an env object", () => {
        expect(readViteApiUrlFrom(undefined)).toBe("")
        expect(
            readViteApiUrlFrom({ VITE_API_URL: "  https://api.test  " }),
        ).toBe("https://api.test")
        expect(
            viteMetaEnv({ env: { VITE_API_URL: "http://localhost:3000" } }),
        ).toEqual({
            VITE_API_URL: "http://localhost:3000",
        })
    })

    it("returns an empty API URL when import.meta.env is missing", () => {
        Object.defineProperty(import.meta, "env", {
            configurable: true,
            value: undefined,
        })

        expect(viteMetaEnv()).toBeUndefined()
        expect(viteMetaEnv({ env: undefined })).toBeUndefined()
        expect(api.url).toBe("")
    })
})