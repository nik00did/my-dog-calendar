import type { CalendarEvent, CalendarSnapshot } from "@src/domain"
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

export function nextEventCard(
    event: CalendarEvent,
    snapshot: CalendarSnapshot,
    today: Date = new Date(),
): {
    whenLabel: string
    time: string
    kindLabel: string
    location: string | undefined
    companions: string
} {
    const when = new Date(event.dateTime)

    return {
        whenLabel: whenLabelFromDate(when, today),
        time: formatEventClock(when),
        kindLabel: kindLabelFromType(event.type),
        location: event.location,
        companions: companionsLabel(event, snapshot),
    }
}
