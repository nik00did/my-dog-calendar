import {
    asCalendarSnapshot,
    createCalendarEvent,
    createDogFriend,
    createId,
    createMyDog,
    createSavedLocation,
    DEFAULT_EVENT_TYPE,
    emptySnapshot,
    isCalendarEventType,
    isCalendarSnapshot,
    listEventsForDog,
    nextUpcomingEvent,
    SNAPSHOT_VERSION,
} from "@src/domain"

describe("domain helpers", () => {
    it("creates an empty v1 snapshot with list collections", () => {
        expect(emptySnapshot()).toEqual({
            version: SNAPSHOT_VERSION,
            myDogs: [],
            dogFriends: [],
            locations: [],
            events: [],
        })
    })

    it("creates ids and multiple own dogs", () => {
        const first = createMyDog({ name: "Nala" })
        const second = createMyDog({
            name: "Koda",
            photo: "https://example.com/koda.jpg",
            notes: "Loves mud",
        })

        expect(createId()).toEqual(expect.any(String))
        expect(first.id).not.toBe(second.id)
        expect(first.name).toBe("Nala")
        expect(second.photo).toBe("https://example.com/koda.jpg")
    })

    it("defaults friend traits and ratings", () => {
        const friend = createDogFriend({ name: "Mochi" })

        expect(friend.traits).toEqual([])
        expect(friend.ratings).toEqual({})
    })

    it("creates saved locations with ids", () => {
        const park = createSavedLocation({
            name: "Park",
            link: "https://maps.example/park",
        })
        const lake = createSavedLocation({ name: "Lake" })

        expect(park.id).not.toBe(lake.id)
        expect(park).toMatchObject({
            name: "Park",
            link: "https://maps.example/park",
        })
        expect(lake.name).toBe("Lake")
    })

    it("defaults calendar events to type walk", () => {
        const event = createCalendarEvent({
            dateTime: "2026-12-09T10:00:00.000Z",
        })

        expect(event.type).toBe(DEFAULT_EVENT_TYPE)
        expect(event.status).toBe("planned")
        expect(event.myDogIds).toEqual([])
        expect(event.dogFriendIds).toEqual([])
        expect(isCalendarEventType("walk")).toBe(true)
        expect(isCalendarEventType("vet")).toBe(false)
    })

    it("lists events that include a dog as owner or friend", () => {
        const mine = createMyDog({ name: "Nala" })
        const friend = createDogFriend({ name: "Mochi" })
        const snapshot = {
            ...emptySnapshot(),
            myDogs: [mine],
            dogFriends: [friend],
            events: [
                createCalendarEvent({
                    dateTime: "2026-12-09T10:00:00.000Z",
                    myDogIds: [mine.id],
                }),
                createCalendarEvent({
                    dateTime: "2026-12-09T12:00:00.000Z",
                    type: "training",
                    dogFriendIds: [friend.id],
                }),
                createCalendarEvent({
                    dateTime: "2026-12-09T14:00:00.000Z",
                }),
            ],
        }

        expect(listEventsForDog(snapshot, mine.id)).toHaveLength(1)
        expect(listEventsForDog(snapshot, friend.id)).toHaveLength(1)
        expect(listEventsForDog(snapshot, "missing")).toHaveLength(0)
    })

    it("picks the soonest event that is not in the past", () => {
        const now = new Date("2026-12-27T12:00:00.000Z")
        const past = createCalendarEvent({
            dateTime: "2026-12-27T09:00:00.000Z",
        })
        const later = createCalendarEvent({
            dateTime: "2026-12-28T18:00:00.000Z",
            type: "training",
        })
        const sooner = createCalendarEvent({
            dateTime: "2026-12-27T15:00:00.000Z",
        })

        expect(
            nextUpcomingEvent([later, past, sooner], now)?.id,
        ).toBe(sooner.id)
        expect(nextUpcomingEvent([past], now)).toBeUndefined()
        expect(nextUpcomingEvent([])).toBeUndefined()
    })

    it("rejects values that are not v1 snapshots", () => {
        expect(isCalendarSnapshot(null)).toBe(false)
        expect(isCalendarSnapshot("nope")).toBe(false)
        expect(isCalendarSnapshot({ version: 2 })).toBe(false)
        expect(
            isCalendarSnapshot({
                version: SNAPSHOT_VERSION,
                myDogs: [],
            }),
        ).toBe(false)
        expect(
            isCalendarSnapshot({
                version: SNAPSHOT_VERSION,
                myDogs: [],
                dogFriends: [],
            }),
        ).toBe(false)
        expect(
            isCalendarSnapshot({
                version: SNAPSHOT_VERSION,
                myDogs: [],
                dogFriends: [],
                events: [],
                locations: "nope",
            }),
        ).toBe(false)
        expect(
            isCalendarSnapshot({
                version: SNAPSHOT_VERSION,
                myDogs: [],
                dogFriends: [],
                events: [],
            }),
        ).toBe(true)
        expect(isCalendarSnapshot(emptySnapshot())).toBe(true)
        expect(
            asCalendarSnapshot({
                version: SNAPSHOT_VERSION,
                myDogs: [],
                dogFriends: [],
                events: [],
            }),
        ).toEqual(emptySnapshot())
    })
})
