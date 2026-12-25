import { MongoMemoryServer } from "mongodb-memory-server"
import request from "supertest"
import { createApp } from "../src/app.js"
import { connectDb, disconnectDb, isDbConnected } from "../src/db/connect.js"
import {
    createMongoSnapshotStore,
    resetCalendarDocuments,
} from "../src/db/mongoSnapshotStore.js"
import { emptySnapshot } from "../src/snapshot.js"
import { sampleSnapshot } from "./helpers.js"

jest.setTimeout(60_000)

describe("mongo snapshot store", (): void => {
    let mongod: MongoMemoryServer

    beforeAll(async (): Promise<void> => {
        mongod = await MongoMemoryServer.create()
        await connectDb(mongod.getUri())
    })

    afterEach(async (): Promise<void> => {
        await resetCalendarDocuments()
    })

    afterAll(async (): Promise<void> => {
        await disconnectDb()
        await mongod.stop()
    })

    it("loads an empty snapshot when nothing is stored", async (): Promise<void> => {
        const store = createMongoSnapshotStore()

        expect(await store.load()).toEqual(emptySnapshot())
    })

    it("round-trips a snapshot through Mongo", async (): Promise<void> => {
        const store = createMongoSnapshotStore()
        const snapshot = sampleSnapshot()

        expect(await store.save(snapshot)).toEqual(snapshot)
        expect(await store.load()).toEqual(snapshot)
    })

    it("exposes the snapshot over HTTP when the db is up", async (): Promise<void> => {
        const app = createApp({
            store: createMongoSnapshotStore(),
            isDbConnected,
        })
        const snapshot = sampleSnapshot()

        const health = await request(app).get("/health")

        expect(health.body).toEqual({ ok: true, db: "up" })

        await request(app).put("/snapshot").send(snapshot)

        const loaded = await request(app).get("/snapshot")

        expect(loaded.status).toBe(200)
        expect(loaded.body).toEqual(snapshot)
    })
})
