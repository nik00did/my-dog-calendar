import { CALENDAR_EVENT_TYPES, type CalendarEvent } from "@src/domain"
import type { OccupiedDay } from "@src/shared/ui/organisms/MonthCalendar"
import { localDateKey } from "@src/shared/utils"

export function occupiedDaysFromEvents(
    events: readonly CalendarEvent[],
): OccupiedDay[] {
    const byDay = new Map<string, Set<(typeof CALENDAR_EVENT_TYPES)[number]>>()

    for (const event of events) {
        const key = localDateKey(new Date(event.dateTime))
        const kinds = byDay.get(key) ?? new Set<(typeof CALENDAR_EVENT_TYPES)[number]>()

        if (event.type === "walk" || event.type === "training")
            kinds.add(event.type)

        byDay.set(key, kinds)
    }

    return [...byDay.entries()].map(([date, kinds]) => ({
        date,
        kinds: CALENDAR_EVENT_TYPES.filter((kind) => kinds.has(kind)),
    }))
}

export function earliestEventOnDay(
    events: readonly CalendarEvent[],
    isoDate: string,
): CalendarEvent | undefined {
    return events
        .filter((event) => localDateKey(new Date(event.dateTime)) === isoDate)
        .sort((left, right) => left.dateTime.localeCompare(right.dateTime))[0]
}
