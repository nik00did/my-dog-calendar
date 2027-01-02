import { jest } from "@jest/globals"
import config from "@src/config"
import type { CalendarSnapshot } from "@src/domain"
import {
    createCalendarEvent,
    createDogFriend,
    createMyDog,
    createSavedLocation,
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

    it("leaves local data unchanged when hydrate GET fails", async () => {
        const memory = createMemoryStorage()
        const local = createLocalStorageCalendarStore(memory)
        const localOnly = createCalendarEvent({
            dateTime: "2026-06-05T10:00:00.000Z",
            location: "Local only",
        })

        await local.saveEvent(localOnly)

        const fetchRemoteSnapshot = createFetchMock(async () => ({
            ok: false,
            status: 503,
        }))
        const store = createSyncingCalendarStore({
            local,
            storage: memory,
            http: {
                fetchRemoteSnapshot,
                putRemoteSnapshot: createPutMock(async () => ({ ok: true })),
            },
        })

        await store.hydrate()

        expect(fetchRemoteSnapshot).toHaveBeenCalled()
        expect(await store.load()).toEqual(await local.load())
        expect((await store.load()).events[0]?.location).toBe("Local only")
    })

    it("does not GET when pending and hydrate PUT fails", async () => {
        const memory = createMemoryStorage()
        const local = createLocalStorageCalendarStore(memory)
        const walk = createCalendarEvent({
            dateTime: "2026-06-06T10:00:00.000Z",
            location: "Unsynced",
        })

        await local.saveEvent(walk)
        memory.setItem(config.storage.syncPendingKey, "1")

        const fetchRemoteSnapshot = createFetchMock(async () => ({
            ok: true,
            snapshot: {
                ...emptySnapshot(),
                events: [
                    createCalendarEvent({
                        dateTime: "2099-01-01T00:00:00.000Z",
                    }),
                ],
            },
        }))
        const putRemoteSnapshot = createPutMock(async () => ({
            ok: false,
            status: 500,
        }))
        const store = createSyncingCalendarStore({
            local,
            storage: memory,
            http: { fetchRemoteSnapshot, putRemoteSnapshot },
        })

        await store.hydrate()

        expect(putRemoteSnapshot).toHaveBeenCalled()
        expect(fetchRemoteSnapshot).not.toHaveBeenCalled()
        expect(memory.getItem(config.storage.syncPendingKey)).toBe("1")
        expect((await store.load()).events[0]?.location).toBe("Unsynced")
    })

    it("PUTs after dog, friend, location, and event mutations", async () => {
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
        const event = createCalendarEvent({
            dateTime: "2026-06-09T10:00:00.000Z",
        })
        const dog = createMyDog({ name: "Rex" })
        const friend = createDogFriend({ name: "Bella" })
        const park = createSavedLocation({ name: "Park" })

        await store.saveEvent(event)
        await store.removeEvent(event.id)
        await store.saveMyDog(dog)
        await store.removeMyDog(dog.id)
        await store.saveDogFriend(friend)
        await store.removeDogFriend(friend.id)
        await store.saveLocation(park)
        await store.removeLocation(park.id)
        await store.replaceSnapshot(emptySnapshot())

        expect(putRemoteSnapshot).toHaveBeenCalledTimes(8)
    })

    it("retries PUT on the next mutation after a failed push", async () => {
        const memory = createMemoryStorage()
        const local = createLocalStorageCalendarStore(memory)
        let putCalls = 0
        const putRemoteSnapshot = createPutMock(async () => {
            putCalls += 1

            return putCalls === 1
                ? { ok: false, status: 500 }
                : { ok: true }
        })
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
            createCalendarEvent({ dateTime: "2026-06-07T10:00:00.000Z" }),
        )
        expect(memory.getItem(config.storage.syncPendingKey)).toBe("1")

        await store.saveEvent(
            createCalendarEvent({ dateTime: "2026-06-08T10:00:00.000Z" }),
        )

        expect(putRemoteSnapshot).toHaveBeenCalledTimes(2)
        expect(memory.getItem(config.storage.syncPendingKey)).toBeNull()
        expect((await store.load()).events).toHaveLength(2)
    })
})