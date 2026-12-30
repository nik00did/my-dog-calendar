import config from "@src/config"
import {
    clearAuthToken,
    getAuthToken,
    setAuthToken,
} from "@src/auth/tokenStorage"

describe("token storage", () => {
    afterEach(() => {
        clearAuthToken()
    })

    it("stores and reads the auth token", () => {
        setAuthToken("abc.def.ghi")
        expect(getAuthToken()).toBe("abc.def.ghi")
        expect(localStorage.getItem(config.auth.storageKey)).toBe("abc.def.ghi")
    })

    it("clears missing or blank tokens", () => {
        expect(getAuthToken()).toBeUndefined()
        localStorage.setItem(config.auth.storageKey, "   ")
        expect(getAuthToken()).toBeUndefined()
        clearAuthToken()
        expect(getAuthToken()).toBeUndefined()
    })
})