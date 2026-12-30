import * as auth from "@src/auth"

describe("auth barrel", () => {
    it("re-exports the auth helpers", () => {
        expect(typeof auth.loginWithPassword).toBe("function")
        expect(typeof auth.apiFetch).toBe("function")
        expect(typeof auth.isAuthRequired).toBe("function")
    })
})