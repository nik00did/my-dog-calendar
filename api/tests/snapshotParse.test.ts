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
