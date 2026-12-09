import config from "@src/config"
import {
    createCalendarEvent,
    createDogFriend,
    createMyDog,
    emptySnapshot,
} from "@src/domain"
import { createLocalStorageCalendarStore } from "@src/storage"
import { parseSnapshot, removeById, upsertById } from "@src/storage/helpers.ts"
import { createMemoryStorage } from "../helpers/memoryStorage.ts"

describe("localStorage calendar store", () => {
    it("uses the config storage key on window localStorage by default", () => {
        localStorage.clear()
        const store = createLocalStorageCalendarStore()
        const dog = createMyDog({ name: "Nala" })

        store.saveMyDog(dog)

        expect(localStorage.getItem(config.storage.key)).toContain("Nala")
        expect(store.load().myDogs[0]?.name).toBe("Nala")
        localStorage.clear()
    })

    it("round-trips several dogs, friends, and events", () => {
        const store = createLocalStorageCalendarStore(createMemoryStorage())
        const nala = createMyDog({ name: "Nala" })
        const koda = createMyDog({ name: "Koda" })
        const mochi = createDogFriend({
            name: "Mochi",
            traits: ["Friendly"],
            ratings: { sociability: 4 },
        })
        const walk = createCalendarEvent({
            dateTime: "2026-12-09T10:00:00.000Z",
            myDogIds: [nala.id, koda.id],
            dogFriendIds: [mochi.id],
            location: "Park",
            notes: "Muddy but fun",
            takeaways: "Shorter loop next time",
            mood: "great",
            status: "done",
        })

        store.saveMyDog(nala)
        store.saveMyDog(koda)
        store.saveDogFriend(mochi)
        store.saveEvent(walk)

        const loaded = store.load()

        expect(loaded.myDogs.map((dog) => dog.name)).toEqual(["Nala", "Koda"])
        expect(loaded.dogFriends[0]?.name).toBe("Mochi")
        expect(loaded.events[0]).toMatchObject({
            type: "walk",
            location: "Park",
            mood: "great",
        })
    })

    it("updates and removes records by id", () => {
        const store = createLocalStorageCalendarStore(createMemoryStorage())
        const dog = createMyDog({ name: "Nala" })
        const friend = createDogFriend({ name: "Mochi" })
        const event = createCalendarEvent({
            dateTime: "2026-12-09T10:00:00.000Z",
            myDogIds: [dog.id],
        })

        store.saveMyDog(dog)
        store.saveDogFriend(friend)
        store.saveEvent(event)
        store.saveMyDog({ ...dog, name: "Nala Prime" })
        store.saveDogFriend({ ...friend, name: "Mochi Prime" })
        store.saveEvent({ ...event, status: "done" })

        expect(store.load().myDogs[0]?.name).toBe("Nala Prime")
        expect(store.load().dogFriends[0]?.name).toBe("Mochi Prime")
        expect(store.load().events[0]?.status).toBe("done")

        store.removeMyDog(dog.id)
        store.removeDogFriend(friend.id)
        store.removeEvent(event.id)

        expect(store.load()).toEqual(emptySnapshot())
    })

    it("returns an empty snapshot when storage is missing, invalid, or unreadable", () => {
        const key = config.storage.key
        const invalid = createLocalStorageCalendarStore(
            createMemoryStorage({ [key]: "{not-json" }),
        )
        const wrongShape = createLocalStorageCalendarStore(
            createMemoryStorage({ [key]: JSON.stringify({ version: 1 }) }),
        )
        const blocked = createLocalStorageCalendarStore({
            getItem() {
                throw new Error("blocked")
            },
            setItem() {},
        })

        expect(invalid.load()).toEqual(emptySnapshot())
        expect(wrongShape.load()).toEqual(emptySnapshot())
        expect(blocked.load()).toEqual(emptySnapshot())
        expect(parseSnapshot(null)).toEqual(emptySnapshot())
        expect(parseSnapshot("")).toEqual(emptySnapshot())
    })
})

describe("storage helpers", () => {
    it("upserts and removes by id", () => {
        const first = { id: "a", name: "one" }
        const updated = { id: "a", name: "two" }
        const extra = { id: "b", name: "three" }

        expect(upsertById([first], extra)).toEqual([first, extra])
        expect(upsertById([first], updated)).toEqual([updated])
        expect(removeById([first, extra], "a")).toEqual([extra])
        expect(removeById([first], "missing")).toEqual([first])
    })
})
