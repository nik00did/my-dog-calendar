import { MongoMemoryServer } from "mongodb-memory-server"
import request from "supertest"
import { OWNER_SUB } from "../src/auth/constants.js"
import { createApp } from "../src/app.js"
import { createTestAuthConfig } from "../src/auth/config.js"
import { connectDb, disconnectDb, isDbConnected } from "../src/db/connect.js"
import { CalendarModel } from "../src/db/calendarModel.js"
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

        expect(await store.load(OWNER_SUB)).toEqual(emptySnapshot())
    })

    it("loads a legacy document without locations as an empty catalog", async (): Promise<void> => {
        await CalendarModel.collection.insertOne({
            _id: OWNER_SUB,
            version: 1,
            myDogs: [],
            dogFriends: [],
            events: [],
        } as never)

        expect(await createMongoSnapshotStore().load(OWNER_SUB)).toEqual(
            emptySnapshot(),
        )
    })

    it("round-trips a snapshot through Mongo", async (): Promise<void> => {
        const store = createMongoSnapshotStore()
        const snapshot = sampleSnapshot()

        expect(await store.save(OWNER_SUB, snapshot)).toEqual(snapshot)
        expect(await store.load(OWNER_SUB)).toEqual(snapshot)
    })

    it("exposes the snapshot over HTTP when the db is up", async (): Promise<void> => {
        const app = createApp({
            store: createMongoSnapshotStore(),
            isDbConnected,
            auth: createTestAuthConfig(),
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
