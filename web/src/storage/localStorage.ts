import config from "@src/config"
import type {
    CalendarEvent,
    CalendarSnapshot,
    DogFriend,
    MyDog,
    SavedLocation,
} from "@src/domain"
import {
    parseSnapshot,
    removeById,
    serializeSnapshot,
    upsertById,
} from "./helpers.ts"
import type { CalendarStore, StorageLike } from "./types.ts"

function readSnapshot(storage: StorageLike, key: string): CalendarSnapshot {
    try {
        return parseSnapshot(storage.getItem(key))
    } catch {
        return parseSnapshot(null)
    }
}

function writeSnapshot(
    storage: StorageLike,
    key: string,
    snapshot: CalendarSnapshot,
): CalendarSnapshot {
    storage.setItem(key, serializeSnapshot(snapshot))

    return snapshot
}

export function createLocalStorageCalendarStore(
    storage: StorageLike = localStorage,
    key: string = config.storage.key,
): CalendarStore {
    return {
        load() {
            return Promise.resolve(readSnapshot(storage, key))
        },
        replaceSnapshot(snapshot: CalendarSnapshot) {
            return Promise.resolve(writeSnapshot(storage, key, snapshot))
        },
        saveMyDog(dog: MyDog) {
            const snapshot = readSnapshot(storage, key)

            return Promise.resolve(
                writeSnapshot(storage, key, {
                    ...snapshot,
                    myDogs: upsertById(snapshot.myDogs, dog),
                }),
            )
        },
        removeMyDog(id: string) {
            const snapshot = readSnapshot(storage, key)

            return Promise.resolve(
                writeSnapshot(storage, key, {
                    ...snapshot,
                    myDogs: removeById(snapshot.myDogs, id),
                }),
            )
        },
        saveDogFriend(friend: DogFriend) {
            const snapshot = readSnapshot(storage, key)

            return Promise.resolve(
                writeSnapshot(storage, key, {
                    ...snapshot,
                    dogFriends: upsertById(snapshot.dogFriends, friend),
                }),
            )
        },
        removeDogFriend(id: string) {
            const snapshot = readSnapshot(storage, key)

            return Promise.resolve(
                writeSnapshot(storage, key, {
                    ...snapshot,
                    dogFriends: removeById(snapshot.dogFriends, id),
                }),
            )
        },
        saveLocation(location: SavedLocation) {
            const snapshot = readSnapshot(storage, key)

            return Promise.resolve(
                writeSnapshot(storage, key, {
                    ...snapshot,
                    locations: upsertById(snapshot.locations, location),
                }),
            )
        },
        removeLocation(id: string) {
            const snapshot = readSnapshot(storage, key)

            return Promise.resolve(
                writeSnapshot(storage, key, {
                    ...snapshot,
                    locations: removeById(snapshot.locations, id),
                }),
            )
        },
        saveEvent(event: CalendarEvent) {
            const snapshot = readSnapshot(storage, key)

            return Promise.resolve(
                writeSnapshot(storage, key, {
                    ...snapshot,
                    events: upsertById(snapshot.events, event),
                }),
            )
        },
        removeEvent(id: string) {
            const snapshot = readSnapshot(storage, key)

            return Promise.resolve(
                writeSnapshot(storage, key, {
                    ...snapshot,
                    events: removeById(snapshot.events, id),
                }),
            )
        },
    }
}
