import {
    GOOGLE_MAPS_API,
    HTTP_URL_PREFIX,
    type CalendarEvent,
    type CalendarSnapshot,
} from "@src/domain"
import { localDateKey } from "@src/shared/utils"

const EMPTY_COMPANIONS_LABEL = "No dogs selected"

export function formatEventClock(date: Date): string {
    return date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    })
}

export function whenLabelFromDate(when: Date, today: Date): string {
    const key = localDateKey(when)

    if (key === localDateKey(today))
        return "Today"

    const tomorrow = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() + 1,
    )

    if (key === localDateKey(tomorrow))
        return "Tomorrow"

    return when.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
    })
}

export function kindLabelFromType(type: CalendarEvent["type"]): string {
    return type === "training" ? "Next training" : "Next walk"
}

export function companionsLabel(
    event: CalendarEvent,
    snapshot: CalendarSnapshot,
): string {
    const names: string[] = []

    for (const id of event.myDogIds) {
        const dog = snapshot.myDogs.find((entry) => entry.id === id)

        if (dog)
            names.push(dog.name)
    }

    for (const id of event.dogFriendIds) {
        const friend = snapshot.dogFriends.find((entry) => entry.id === id)

        if (friend)
            names.push(friend.name)
    }

    return names.length === 0 ? EMPTY_COMPANIONS_LABEL : names.join(" — ")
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

export type NextEventCardLocation = {
    label: string
    href?: string
}

function nextEventCardLocation(
    event: CalendarEvent,
): NextEventCardLocation | undefined {
    const label = event.location?.trim()

    if (!label)
        return undefined

    const link = event.locationLink?.trim()

    if (!link)
        return { label }

    return {
        label,
        href: resolveLocationHref(link),
    }
}

export function nextEventCard(
    event: CalendarEvent,
    snapshot: CalendarSnapshot,
    today: Date = new Date(),
): {
    whenLabel: string
    time: string
    kindLabel: string
    location: NextEventCardLocation | undefined
    companions: string
} {
    const when = new Date(event.dateTime)

    return {
        whenLabel: whenLabelFromDate(when, today),
        time: formatEventClock(when),
        kindLabel: kindLabelFromType(event.type),
        location: nextEventCardLocation(event),
        companions: companionsLabel(event, snapshot),
    }
}
