import { createApp, type AppDeps } from "../src/app.js"
import { createMemorySnapshotStore } from "../src/snapshotStore.js"
import type { CalendarSnapshot } from "../src/snapshot.js"

export function createTestApp(overrides: Partial<AppDeps> = {}) {
    return createApp({
        store: createMemorySnapshotStore(),
        isDbConnected: (): boolean => false,
        ...overrides,
    })
}

export function sampleSnapshot(): CalendarSnapshot {
    return {
        version: 1,
        myDogs: [
            {
                id: "dog-1",
                name: "Nala",
                notes: "Loves mud",
            },
        ],
        dogFriends: [
            {
                id: "friend-1",
                name: "Mochi",
                traits: ["Friendly"],
                ratings: { sociability: 4 },
            },
        ],
        events: [
            {
                id: "event-1",
                type: "walk",
                dateTime: "2026-12-09T10:00:00.000Z",
                location: "Park",
                myDogIds: ["dog-1"],
                dogFriendIds: ["friend-1"],
                status: "done",
                notes: "Muddy but fun",
                takeaways: "Shorter loop next time",
                mood: "great",
                createdAt: "2026-12-09T09:00:00.000Z",
                updatedAt: "2026-12-09T11:00:00.000Z",
            },
        ],
    }
}
