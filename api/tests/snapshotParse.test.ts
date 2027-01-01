import {
    emptySnapshot,
    parseCalendarSnapshot,
} from "../src/snapshot.js"
import { sampleSnapshot } from "./helpers.js"

describe("parseCalendarSnapshot", (): void => {
    it("accepts a valid snapshot and strips unknown fields", (): void => {
        const parsed = parseCalendarSnapshot({
            ...sampleSnapshot(),
            extra: true,
        })

        expect(parsed).toEqual(sampleSnapshot())
    })

    it("accepts an empty version-1 snapshot", (): void => {
        expect(parseCalendarSnapshot(emptySnapshot())).toEqual(emptySnapshot())
    })

    it("rejects missing collections or the wrong version", (): void => {
        expect(parseCalendarSnapshot(null)).toBeNull()
        expect(
            parseCalendarSnapshot({
                version: 2,
                myDogs: [],
                dogFriends: [],
                events: [],
            }),
        ).toBeNull()
        expect(
            parseCalendarSnapshot({ version: 1, myDogs: [], dogFriends: [] }),
        ).toBeNull()
    })

    it("rejects a dog without a name", (): void => {
        expect(
            parseCalendarSnapshot({
                version: 1,
                myDogs: [{ id: "dog-1" }],
                dogFriends: [],
                events: [],
            }),
        ).toBeNull()
    })

    it("accepts optional locationLink on an event", (): void => {
        const snapshot = sampleSnapshot()
        const walk = snapshot.events[0]

        if (!walk)
            throw new Error("sample snapshot must include an event")

        expect(
            parseCalendarSnapshot({
                ...snapshot,
                events: [
                    {
                        ...walk,
                        locationLink: "https://maps.example/park",
                    },
                ],
            }),
        ).toEqual({
            ...snapshot,
            events: [
                {
                    ...walk,
                    locationLink: "https://maps.example/park",
                },
            ],
        })
    })

    it("accepts optional duration and travel minutes on an event", (): void => {
        const snapshot = sampleSnapshot()
        const walk = snapshot.events[0]

        if (!walk)
            throw new Error("sample snapshot must include an event")

        expect(
            parseCalendarSnapshot({
                ...snapshot,
                events: [
                    {
                        ...walk,
                        durationMinutes: 90,
                        travelMinutes: 30,
                    },
                ],
            }),
        ).toEqual({
            ...snapshot,
            events: [
                {
                    ...walk,
                    durationMinutes: 90,
                    travelMinutes: 30,
                },
            ],
        })
    })

    it("rejects invalid duration or travel minutes", (): void => {
        const snapshot = sampleSnapshot()
        const walk = snapshot.events[0]

        if (!walk)
            throw new Error("sample snapshot must include an event")

        expect(
            parseCalendarSnapshot({
                ...snapshot,
                events: [{ ...walk, durationMinutes: 0 }],
            }),
        ).toBeNull()
        expect(
            parseCalendarSnapshot({
                ...snapshot,
                events: [{ ...walk, travelMinutes: 1.5 }],
            }),
        ).toBeNull()
    })

    it("treats a missing locations collection as empty", (): void => {
        const parsed = parseCalendarSnapshot({
            version: 1,
            myDogs: [],
            dogFriends: [],
            events: [],
        })

        expect(parsed).toEqual(emptySnapshot())
    })

    it("accepts saved locations and optional locationId on an event", (): void => {
        const snapshot = sampleSnapshot()

        expect(parseCalendarSnapshot(snapshot)).toEqual(snapshot)
        expect(
            parseCalendarSnapshot({
                ...snapshot,
                locations: [{ id: "loc-2", name: "Lake" }],
                events: snapshot.events.map((event) => ({
                    ...event,
                    locationId: "loc-2",
                })),
            }),
        ).toEqual({
            ...snapshot,
            locations: [{ id: "loc-2", name: "Lake" }],
            events: snapshot.events.map((event) => ({
                ...event,
                locationId: "loc-2",
            })),
        })
    })

    it("keeps an event locationId that is not in the catalog", (): void => {
        const snapshot = sampleSnapshot()
        const walk = snapshot.events[0]

        if (!walk)
            throw new Error("sample snapshot must include an event")

        expect(
            parseCalendarSnapshot({
                ...snapshot,
                locations: [],
                events: [{ ...walk, locationId: "deleted-park" }],
            }),
        ).toEqual({
            ...snapshot,
            locations: [],
            events: [{ ...walk, locationId: "deleted-park" }],
        })
    })

    it("rejects invalid locations", (): void => {
        expect(
            parseCalendarSnapshot({
                version: 1,
                myDogs: [],
                dogFriends: [],
                locations: "nope",
                events: [],
            }),
        ).toBeNull()
        expect(
            parseCalendarSnapshot({
                version: 1,
                myDogs: [],
                dogFriends: [],
                locations: [{ id: "loc-1" }],
                events: [],
            }),
        ).toBeNull()
    })

    it("rejects an event with an unknown type", (): void => {
        const snapshot = sampleSnapshot()
        const walk = snapshot.events[0]

        if (!walk)
            throw new Error("sample snapshot must include an event")

        expect(
            parseCalendarSnapshot({
                ...snapshot,
                events: [{ ...walk, type: "vet" }],
            }),
        ).toBeNull()
    })
})
