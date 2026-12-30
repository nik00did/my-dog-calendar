import request from "supertest"
import { OWNER_SUB } from "../src/auth/constants.js"
import { emptySnapshot } from "../src/snapshot.js"
import {
    createAuthEnabledTestApp,
    createTestApp,
    loginForToken,
    sampleSnapshot,
} from "./helpers.js"

describe("auth routes", (): void => {
    it("POST /auth/login returns a token for valid credentials", async (): Promise<void> => {
        const app = createAuthEnabledTestApp()
        const response = await request(app)
            .post("/auth/login")
            .send({ username: "julnik", password: "test-password" })

        expect(response.status).toBe(200)
        expect(response.body).toEqual({
            ok: true,
            token: expect.any(String),
        })
    })

    it("POST /auth/login rejects invalid credentials", async (): Promise<void> => {
        const app = createAuthEnabledTestApp()
        const response = await request(app)
            .post("/auth/login")
            .send({ username: "julnik", password: "wrong" })

        expect(response.status).toBe(401)
        expect(response.body).toEqual({
            ok: false,
            error: "invalid credentials",
        })
    })

    it("GET /auth/session accepts a valid Bearer token", async (): Promise<void> => {
        const app = createAuthEnabledTestApp()
        const token = await loginForToken(app)
        const response = await request(app)
            .get("/auth/session")
            .set("Authorization", `Bearer ${token}`)

        expect(response.status).toBe(200)
        expect(response.body).toEqual({ ok: true, sub: OWNER_SUB })
    })

    it("GET /auth/session returns 401 without a token", async (): Promise<void> => {
        const app = createAuthEnabledTestApp()
        const response = await request(app).get("/auth/session")

        expect(response.status).toBe(401)
    })
})

describe("snapshot auth", (): void => {
    it("GET /snapshot returns 401 when auth is enabled and no token", async (): Promise<void> => {
        const app = createAuthEnabledTestApp()
        const response = await request(app).get("/snapshot")

        expect(response.status).toBe(401)
    })

    it("GET/PUT /snapshot work with a Bearer token when auth is enabled", async (): Promise<void> => {
        const app = createAuthEnabledTestApp()
        const token = await loginForToken(app)
        const snapshot = sampleSnapshot()

        const saved = await request(app)
            .put("/snapshot")
            .set("Authorization", `Bearer ${token}`)
            .send(snapshot)

        expect(saved.status).toBe(200)
        expect(saved.body).toEqual(snapshot)

        const loaded = await request(app)
            .get("/snapshot")
            .set("Authorization", `Bearer ${token}`)

        expect(loaded.status).toBe(200)
        expect(loaded.body).toEqual(snapshot)
    })

    it("GET /snapshot stays open when AUTH_DISABLED", async (): Promise<void> => {
        const app = createTestApp()
        const response = await request(app).get("/snapshot")

        expect(response.status).toBe(200)
        expect(response.body).toEqual(emptySnapshot())
    })
})