import type { CalendarEvent } from "@src/domain"

export const DAY_HOUR_COUNT = 24

export const ALL_DAY_HOURS: readonly number[] = Array.from(
    { length: DAY_HOUR_COUNT },
    (_, index) => index,
)

export function eventHourKey(event: CalendarEvent): number {
    return new Date(event.dateTime).getHours()
}

export function uniqueEventHours(events: readonly CalendarEvent[]): number[] {
    const hours = new Set(events.map((event) => eventHourKey(event)))

    return [...hours].sort((left, right) => left - right)
}

export function eventsInHour(
    events: readonly CalendarEvent[],
    hour: number,
): CalendarEvent[] {
    return events.filter((event) => eventHourKey(event) === hour)
}