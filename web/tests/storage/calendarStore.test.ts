import config from "@src/config"
import {
    createCalendarEvent,
    createDogFriend,
    createMyDog,
    createSavedLocation,
    emptySnapshot,
} from "@src/domain"
import { createLocalStorageCalendarStore } from "@src/storage"
import { parseSnapshot, removeById, upsertById } from "@src/storage/helpers.ts"
import { createMemoryStorage } from "../helpers/memoryStorage.ts"

describe("localStorage calendar store", () => {
    it("uses the config storage key on window localStorage by default", async () => {
        localStorage.clear()
        const store = createLocalStorageCalendarStore()
        const dog = createMyDog({ name: "Nala" })

        await store.saveMyDog(dog)

        expect(localStorage.getItem(config.storage.key)).toContain("Nala")
        expect((await store.load()).myDogs[0]?.name).toBe("Nala")
        localStorage.clear()
    })

    it("round-trips several dogs, friends, and events", async () => {
        const store = createLocalStorageCalendarStore(createMemoryStorage())
        const nala = createMyDog({ name: "Nala" })
        const koda = createMyDog({ name: "Koda" })
        const mochi = createDogFriend({
            name: "Mochi",
            traits: ["Friendly"],
            ratings: { sociability: 4 },
        })
        const park = createSavedLocation({
            name: "Park",
            link: "https://maps.example/park",
        })
        const walk = createCalendarEvent({
            dateTime: "2026-12-09T10:00:00.000Z",
            myDogIds: [nala.id, koda.id],
            dogFriendIds: [mochi.id],
            location: "Park",
            locationId: park.id,
            notes: "Muddy but fun",
            takeaways: "Shorter loop next time",
            mood: "great",
            status: "done",
        })

        await store.saveMyDog(nala)
        await store.saveMyDog(koda)
        await store.saveDogFriend(mochi)
        await store.saveLocation(park)
        await store.saveEvent(walk)

        const loaded = await store.load()

        expect(loaded.myDogs.map((dog) => dog.name)).toEqual(["Nala", "Koda"])
        expect(loaded.dogFriends[0]?.name).toBe("Mochi")
        expect(loaded.locations[0]).toMatchObject({
            name: "Park",
            link: "https://maps.example/park",
        })
        expect(loaded.events[0]).toMatchObject({
            type: "walk",
            location: "Park",
            locationId: park.id,
            mood: "great",
        })
    })

    it("updates and removes records by id", async () => {
        const store = createLocalStorageCalendarStore(createMemoryStorage())
        const dog = createMyDog({ name: "Nala" })
        const friend = createDogFriend({ name: "Mochi" })
        const park = createSavedLocation({ name: "Park" })
        const event = createCalendarEvent({
            dateTime: "2026-12-09T10:00:00.000Z",
            myDogIds: [dog.id],
            location: "Park",
            locationId: park.id,
        })

        await store.saveMyDog(dog)
        await store.saveDogFriend(friend)
        await store.saveLocation(park)
        await store.saveEvent(event)
        await store.saveMyDog({ ...dog, name: "Nala Prime" })
        await store.saveDogFriend({ ...friend, name: "Mochi Prime" })
        await store.saveLocation({ ...park, name: "Park Prime" })
        await store.saveEvent({ ...event, status: "done" })

        expect((await store.load()).myDogs[0]?.name).toBe("Nala Prime")
        expect((await store.load()).dogFriends[0]?.name).toBe("Mochi Prime")
        expect((await store.load()).locations[0]?.name).toBe("Park Prime")
        expect((await store.load()).events[0]).toMatchObject({
            status: "done",
            location: "Park",
            locationId: park.id,
        })

        await store.removeLocation(park.id)

        expect((await store.load()).locations).toEqual([])
        expect((await store.load()).events[0]).toMatchObject({
            location: "Park",
            locationId: park.id,
        })

        await store.removeMyDog(dog.id)
        await store.removeDogFriend(friend.id)
        await store.removeEvent(event.id)

        expect(await store.load()).toEqual(emptySnapshot())
    })

    it("returns an empty snapshot when storage is missing, invalid, or unreadable", async () => {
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
            removeItem() {},
        })

        expect(await invalid.load()).toEqual(emptySnapshot())
        expect(await wrongShape.load()).toEqual(emptySnapshot())
        expect(await blocked.load()).toEqual(emptySnapshot())
        expect(parseSnapshot(null)).toEqual(emptySnapshot())
        expect(parseSnapshot("")).toEqual(emptySnapshot())
        expect(
            parseSnapshot(
                JSON.stringify({
                    version: 1,
                    myDogs: [],
                    dogFriends: [],
                    events: [],
                }),
            ),
        ).toEqual(emptySnapshot())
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
