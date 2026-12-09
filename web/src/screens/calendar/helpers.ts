import { CALENDAR_EVENT_TYPES, type CalendarEvent } from "@src/domain"
import type { OccupiedDay } from "@src/shared/ui/organisms/MonthCalendar"

export function localDateKey(date: Date): string {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const day = String(date.getDate()).padStart(2, "0")

    return `${year}-${month}-${day}`
}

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
