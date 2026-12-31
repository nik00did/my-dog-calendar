import { jest } from "@jest/globals"
import config from "@src/config"
import type { CalendarSnapshot } from "@src/domain"
import {
    createCalendarEvent,
    emptySnapshot,
} from "@src/domain"
import { createLocalStorageCalendarStore } from "@src/storage"
import type { SnapshotHttpClient } from "@src/storage/syncingCalendarStore.ts"
import { createSyncingCalendarStore } from "@src/storage/syncingCalendarStore.ts"
import { createMemoryStorage } from "../helpers/memoryStorage.ts"

function createFetchMock(
    impl: SnapshotHttpClient["fetchRemoteSnapshot"],
): SnapshotHttpClient["fetchRemoteSnapshot"] {
    return jest.fn(impl)
}

function createPutMock(
    impl: SnapshotHttpClient["putRemoteSnapshot"],
): SnapshotHttpClient["putRemoteSnapshot"] {
    return jest.fn(impl)
}

describe("syncing calendar store", () => {
    it("hydrates from the server when nothing is pending locally", async () => {
        const memory = createMemoryStorage()
        const local = createLocalStorageCalendarStore(memory)
        const remote: CalendarSnapshot = {
            ...emptySnapshot(),
            events: [
                createCalendarEvent({
                    dateTime: "2026-06-01T10:00:00.000Z",
                    location: "Remote park",
                }),
            ],
        }
        const fetchRemoteSnapshot = createFetchMock(async () => ({
            ok: true,
            snapshot: remote,
        }))
        const putRemoteSnapshot = createPutMock(async () => ({ ok: true }))

        const store = createSyncingCalendarStore({
            local,
            storage: memory,
            http: { fetchRemoteSnapshot, putRemoteSnapshot },
        })

        await store.hydrate()

        expect(fetchRemoteSnapshot).toHaveBeenCalled()
        expect(putRemoteSnapshot).not.toHaveBeenCalled()
        expect(await store.load()).toEqual(remote)
        expect(memory.getItem(config.storage.syncPendingKey)).toBeNull()
    })

    it("pushes local data instead of GET when sync is pending", async () => {
        const memory = createMemoryStorage()
        const local = createLocalStorageCalendarStore(memory)
        const walk = createCalendarEvent({
            dateTime: "2026-06-02T10:00:00.000Z",
        })

        await local.saveEvent(walk)
        memory.setItem(config.storage.syncPendingKey, "1")

        const fetchRemoteSnapshot = createFetchMock(async () => ({
            ok: false,
            status: 500,
        }))
        const putRemoteSnapshot = createPutMock(async () => ({ ok: true }))

        const store = createSyncingCalendarStore({
            local,
            storage: memory,
            http: { fetchRemoteSnapshot, putRemoteSnapshot },
        })

        await store.hydrate()

        expect(putRemoteSnapshot).toHaveBeenCalledWith(await local.load())
        expect(fetchRemoteSnapshot).not.toHaveBeenCalled()
        expect(memory.getItem(config.storage.syncPendingKey)).toBeNull()
    })

    it("marks pending and keeps local data when PUT fails", async () => {
        const memory = createMemoryStorage()
        const local = createLocalStorageCalendarStore(memory)
        const changes: number[] = []
        const putRemoteSnapshot = createPutMock(async () => ({
            ok: false,
            status: 500,
        }))
        const store = createSyncingCalendarStore({
            local,
            storage: memory,
            onDataChange: () => {
                changes.push(changes.length + 1)
            },
            http: {
                fetchRemoteSnapshot: createFetchMock(async () => ({
                    ok: false,
                    status: 0,
                })),
                putRemoteSnapshot,
            },
        })

        await store.saveEvent(
            createCalendarEvent({ dateTime: "2026-06-03T10:00:00.000Z" }),
        )

        expect(memory.getItem(config.storage.syncPendingKey)).toBe("1")
        expect((await store.load()).events).toHaveLength(1)
        expect(changes.length).toBeGreaterThan(0)
    })

    it("clears pending after a successful mutation push", async () => {
        const memory = createMemoryStorage()
        const local = createLocalStorageCalendarStore(memory)
        const putRemoteSnapshot = createPutMock(async () => ({ ok: true }))
        const store = createSyncingCalendarStore({
            local,
            storage: memory,
            http: {
                fetchRemoteSnapshot: createFetchMock(async () => ({
                    ok: false,
                    status: 0,
                })),
                putRemoteSnapshot,
            },
        })

        await store.saveEvent(
            createCalendarEvent({ dateTime: "2026-06-04T10:00:00.000Z" }),
        )

        expect(putRemoteSnapshot).toHaveBeenCalled()
        expect(memory.getItem(config.storage.syncPendingKey)).toBeNull()
    })
})