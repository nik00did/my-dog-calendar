import request from "supertest"
import { emptySnapshot } from "../src/snapshot.js"
import { createTestApp, sampleSnapshot } from "./helpers.js"

describe("snapshot routes (in-memory)", (): void => {
    it("GET /snapshot returns an empty snapshot", async (): Promise<void> => {
        const response = await request(createTestApp()).get("/snapshot")

        expect(response.status).toBe(200)
        expect(response.body).toEqual(emptySnapshot())
    })

    it("PUT /snapshot persists a valid snapshot for later GET", async (): Promise<void> => {
        const app = createTestApp()
        const snapshot = sampleSnapshot()

        const saved = await request(app).put("/snapshot").send(snapshot)

        expect(saved.status).toBe(200)
        expect(saved.body).toEqual(snapshot)

        const loaded = await request(app).get("/snapshot")

        expect(loaded.status).toBe(200)
        expect(loaded.body).toEqual(snapshot)
    })

    it("PUT /snapshot last-write-wins replaces the whole document", async (): Promise<void> => {
        const app = createTestApp()

        await request(app).put("/snapshot").send(sampleSnapshot())

        const next = emptySnapshot()
        const saved = await request(app).put("/snapshot").send(next)

        expect(saved.body).toEqual(next)
        expect((await request(app).get("/snapshot")).body).toEqual(next)
    })

    it("PUT /snapshot rejects an invalid body", async (): Promise<void> => {
        const response = await request(createTestApp())
            .put("/snapshot")
            .send({ version: 1, myDogs: "nope" })

        expect(response.status).toBe(400)
        expect(response.body).toEqual({
            ok: false,
            error: "body must be a version 1 calendar snapshot",
        })
    })
})
