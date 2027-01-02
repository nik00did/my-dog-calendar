import {
    CALENDAR_EVENT_TYPES,
    DEFAULT_EVENT_TYPE,
    GOOGLE_MAPS_API,
    HTTP_URL_PREFIX,
    SNAPSHOT_VERSION,
} from "./constants.ts"
import type {
    CalendarEvent,
    CalendarEventType,
    CalendarSnapshot,
    DogFriend,
    EventMood,
    EventStatus,
    MyDog,
    SavedLocation,
} from "./types.ts"

export function createId(): string {
    return crypto.randomUUID()
}

function googleMapsSearchHref(address: string): string {
    const { url, queryParams } = GOOGLE_MAPS_API.search
    const search = new URLSearchParams({
        ...queryParams,
        query: address,
    })

    return `${url}?${search.toString()}`
}

export function resolveLocationHref(link: string): string {
    const trimmed = link.trim()

    if (HTTP_URL_PREFIX.test(trimmed))
        return trimmed

    return googleMapsSearchHref(trimmed)
}

export function emptySnapshot(): CalendarSnapshot {
    return {
        version: SNAPSHOT_VERSION,
        myDogs: [],
        dogFriends: [],
        locations: [],
        events: [],
    }
}

export function isCalendarSnapshot(value: unknown): value is CalendarSnapshot {
    if (value === null || typeof value !== "object")
        return false

    const candidate = value as Partial<CalendarSnapshot>

    if (
        candidate.version !== SNAPSHOT_VERSION ||
        !Array.isArray(candidate.myDogs) ||
        !Array.isArray(candidate.dogFriends) ||
        !Array.isArray(candidate.events)
    )
        return false

    return (
        candidate.locations === undefined || Array.isArray(candidate.locations)
    )
}

export function asCalendarSnapshot(value: unknown): CalendarSnapshot | undefined {
    if (!isCalendarSnapshot(value))
        return undefined

    return {
        ...value,
        locations: value.locations ?? [],
    }
}

export function isCalendarEventType(value: string): value is CalendarEventType {
    return (CALENDAR_EVENT_TYPES as readonly string[]).includes(value)
}

export function createMyDog(input: {
    name: string
    photo?: string
    notes?: string
}): MyDog {
    return {
        id: createId(),
        name: input.name,
        photo: input.photo,
        notes: input.notes,
    }
}

export function createDogFriend(input: {
    name: string
    photo?: string
    traits?: string[]
    ratings?: Record<string, number>
    notes?: string
}): DogFriend {
    return {
        id: createId(),
        name: input.name,
        photo: input.photo,
        traits: input.traits ?? [],
        ratings: input.ratings ?? {},
        notes: input.notes,
    }
}

export function createSavedLocation(input: {
    name: string
    link?: string
}): SavedLocation {
    return {
        id: createId(),
        name: input.name,
        link: input.link,
    }
}

export function createCalendarEvent(input: {
    dateTime: string
    type?: CalendarEventType
    durationMinutes?: number
    travelMinutes?: number
    location?: string
    locationLink?: string
    locationId?: string
    myDogIds?: string[]
    dogFriendIds?: string[]
    status?: EventStatus
    notes?: string
    takeaways?: string
    mood?: EventMood
}): CalendarEvent {
    const now = new Date().toISOString()

    return {
        id: createId(),
        type: input.type ?? DEFAULT_EVENT_TYPE,
        dateTime: input.dateTime,
        durationMinutes: input.durationMinutes,
        travelMinutes: input.travelMinutes,
        location: input.location,
        locationLink: input.locationLink,
        locationId: input.locationId,
        myDogIds: input.myDogIds ?? [],
        dogFriendIds: input.dogFriendIds ?? [],
        status: input.status ?? "planned",
        notes: input.notes,
        takeaways: input.takeaways,
        mood: input.mood,
        createdAt: now,
        updatedAt: now,
    }
}

export function listEventsForDog(
    snapshot: CalendarSnapshot,
    dogId: string,
): CalendarEvent[] {
    return snapshot.events.filter(
        (event) =>
            event.myDogIds.includes(dogId) || event.dogFriendIds.includes(dogId),
    )
}

export function nextUpcomingEvent(
    events: readonly CalendarEvent[],
    now: Date = new Date(),
): CalendarEvent | undefined {
    const nowIso = now.toISOString()

    return events
        .filter((event) => event.dateTime >= nowIso)
        .sort((left, right) => left.dateTime.localeCompare(right.dateTime))[0]
}
