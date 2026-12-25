import request from "supertest"
import { createApp } from "../src/app.js"

describe("GET /health", (): void => {
    const app = createApp()

    it("responds with health payload including db status", async (): Promise<void> => {
        const response = await request(app).get("/health")

        expect(response.status).toBe(200)
        expect(response.body).toEqual({ ok: true, db: "down" })
    })

    it("sends CORS header for local Vite origins", async (): Promise<void> => {
        const localhost = await request(app)
            .get("/health")
            .set("Origin", "http://localhost:5173")

        expect(localhost.headers["access-control-allow-origin"]).toBe(
            "http://localhost:5173",
        )

        const bumpedPort = await request(app)
            .get("/health")
            .set("Origin", "http://localhost:5174")

        expect(bumpedPort.headers["access-control-allow-origin"]).toBe(
            "http://localhost:5174",
        )

        const loopback = await request(app)
            .get("/health")
            .set("Origin", "http://127.0.0.1:5173")

        expect(loopback.headers["access-control-allow-origin"]).toBe(
            "http://127.0.0.1:5173",
        )
    })

    it("sends CORS header for WEB_ORIGINS overrides", async (): Promise<void> => {
        const previous = process.env.WEB_ORIGINS
        process.env.WEB_ORIGINS = "https://example.com,https://other.test"

        try {
            const allowed = await request(createApp())
                .get("/health")
                .set("Origin", "https://example.com")

            expect(allowed.headers["access-control-allow-origin"]).toBe(
                "https://example.com",
            )

            const blocked = await request(createApp())
                .get("/health")
                .set("Origin", "https://evil.example")

            expect(
                blocked.headers["access-control-allow-origin"],
            ).toBeUndefined()
        } finally {
            if (previous === undefined)
                delete process.env.WEB_ORIGINS
            else
                process.env.WEB_ORIGINS = previous
        }
    })
})
