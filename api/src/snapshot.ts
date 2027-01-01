export const SNAPSHOT_VERSION = 1 as const

export type SnapshotVersion = typeof SNAPSHOT_VERSION

export type MyDog = {
    id: string
    name: string
    photo?: string
    notes?: string
}

export type DogFriend = {
    id: string
    name: string
    photo?: string
    traits: string[]
    ratings: Record<string, number>
    notes?: string
}

export type CalendarEventType = "walk" | "training"
export type EventStatus = "planned" | "done"
export type EventMood = "great" | "okay" | "tricky"

export type SavedLocation = {
    id: string
    name: string
    link?: string
}

export type CalendarEvent = {
    id: string
    type: CalendarEventType
    dateTime: string
    durationMinutes?: number
    travelMinutes?: number
    location?: string
    locationLink?: string
    locationId?: string
    myDogIds: string[]
    dogFriendIds: string[]
    status: EventStatus
    notes?: string
    takeaways?: string
    mood?: EventMood
    createdAt: string
    updatedAt: string
}

export type CalendarSnapshot = {
    version: SnapshotVersion
    myDogs: MyDog[]
    dogFriends: DogFriend[]
    locations: SavedLocation[]
    events: CalendarEvent[]
}

const EVENT_TYPES: readonly CalendarEventType[] = ["walk", "training"]
const EVENT_STATUSES: readonly EventStatus[] = ["planned", "done"]
const EVENT_MOODS: readonly EventMood[] = ["great", "okay", "tricky"]

export function emptySnapshot(): CalendarSnapshot {
    return {
        version: SNAPSHOT_VERSION,
        myDogs: [],
        dogFriends: [],
        locations: [],
        events: [],
    }
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === "object" && !Array.isArray(value)
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.length > 0
}

function isOptionalString(value: unknown): boolean {
    return value === undefined || typeof value === "string"
}

function isOptionalPositiveMinutes(value: unknown): boolean {
    return (
        value === undefined ||
        (typeof value === "number" &&
            Number.isInteger(value) &&
            value >= 1)
    )
}

function parseStringList(value: unknown): string[] | null {
    if (!Array.isArray(value))
        return null

    if (!value.every((item) => typeof item === "string"))
        return null

    return value
}

function parseRatings(value: unknown): Record<string, number> | null {
    if (!isRecord(value))
        return null

    const ratings: Record<string, number> = {}

    for (const [key, rating] of Object.entries(value)) {
        if (typeof rating !== "number" || !Number.isFinite(rating))
            return null

        ratings[key] = rating
    }

    return ratings
}

function parseList<T>(
    values: unknown,
    parseItem: (value: unknown) => T | null,
): T[] | null {
    if (!Array.isArray(values))
        return null

    const items: T[] = []

    for (const value of values) {
        const item = parseItem(value)

        if (item === null)
            return null

        items.push(item)
    }

    return items
}

function parseMyDog(value: unknown): MyDog | null {
    if (!isRecord(value))
        return null

    if (!isNonEmptyString(value.id) || !isNonEmptyString(value.name))
        return null

    if (!isOptionalString(value.photo) || !isOptionalString(value.notes))
        return null

    const dog: MyDog = {
        id: value.id,
        name: value.name,
    }

    if (typeof value.photo === "string")
        dog.photo = value.photo

    if (typeof value.notes === "string")
        dog.notes = value.notes

    return dog
}

function parseSavedLocation(value: unknown): SavedLocation | null {
    if (!isRecord(value))
        return null

    if (!isNonEmptyString(value.id) || !isNonEmptyString(value.name))
        return null

    if (!isOptionalString(value.link))
        return null

    const location: SavedLocation = {
        id: value.id,
        name: value.name,
    }

    if (typeof value.link === "string")
        location.link = value.link

    return location
}

function parseDogFriend(value: unknown): DogFriend | null {
    if (!isRecord(value))
        return null

    if (!isNonEmptyString(value.id) || !isNonEmptyString(value.name))
        return null

    if (!isOptionalString(value.photo) || !isOptionalString(value.notes))
        return null

    const traits = parseStringList(value.traits)
    const ratings = parseRatings(value.ratings)

    if (traits === null || ratings === null)
        return null

    const friend: DogFriend = {
        id: value.id,
        name: value.name,
        traits,
        ratings,
    }

    if (typeof value.photo === "string")
        friend.photo = value.photo

    if (typeof value.notes === "string")
        friend.notes = value.notes

    return friend
}

function parseCalendarEvent(value: unknown): CalendarEvent | null {
    if (!isRecord(value))
        return null

    if (!isNonEmptyString(value.id) || !isNonEmptyString(value.dateTime))
        return null

    if (!isNonEmptyString(value.createdAt) || !isNonEmptyString(value.updatedAt))
        return null

    if (
        typeof value.type !== "string" ||
        !EVENT_TYPES.includes(value.type as CalendarEventType)
    )
        return null

    if (
        typeof value.status !== "string" ||
        !EVENT_STATUSES.includes(value.status as EventStatus)
    )
        return null

    if (value.mood !== undefined) {
        if (
            typeof value.mood !== "string" ||
            !EVENT_MOODS.includes(value.mood as EventMood)
        )
            return null
    }

    if (
        !isOptionalPositiveMinutes(value.durationMinutes) ||
        !isOptionalPositiveMinutes(value.travelMinutes) ||
        !isOptionalString(value.location) ||
        !isOptionalString(value.locationLink) ||
        !isOptionalString(value.locationId) ||
        !isOptionalString(value.notes) ||
        !isOptionalString(value.takeaways)
    )
        return null

    const myDogIds = parseStringList(value.myDogIds)
    const dogFriendIds = parseStringList(value.dogFriendIds)

    if (myDogIds === null || dogFriendIds === null)
        return null

    const event: CalendarEvent = {
        id: value.id,
        type: value.type as CalendarEventType,
        dateTime: value.dateTime,
        myDogIds,
        dogFriendIds,
        status: value.status as EventStatus,
        createdAt: value.createdAt,
        updatedAt: value.updatedAt,
    }

    if (typeof value.durationMinutes === "number")
        event.durationMinutes = value.durationMinutes

    if (typeof value.travelMinutes === "number")
        event.travelMinutes = value.travelMinutes

    if (typeof value.location === "string")
        event.location = value.location

    if (typeof value.locationLink === "string")
        event.locationLink = value.locationLink

    if (typeof value.locationId === "string")
        event.locationId = value.locationId

    if (typeof value.notes === "string")
        event.notes = value.notes

    if (typeof value.takeaways === "string")
        event.takeaways = value.takeaways

    if (typeof value.mood === "string")
        event.mood = value.mood as EventMood

    return event
}

export function parseCalendarSnapshot(value: unknown): CalendarSnapshot | null {
    if (!isRecord(value))
        return null

    if (value.version !== SNAPSHOT_VERSION)
        return null

    const myDogs = parseList(value.myDogs, parseMyDog)
    const dogFriends = parseList(value.dogFriends, parseDogFriend)
    const locations =
        value.locations === undefined
            ? []
            : parseList(value.locations, parseSavedLocation)
    const events = parseList(value.events, parseCalendarEvent)

    if (
        myDogs === null ||
        dogFriends === null ||
        locations === null ||
        events === null
    )
        return null

    return {
        version: SNAPSHOT_VERSION,
        myDogs,
        dogFriends,
        locations,
        events,
    }
}
