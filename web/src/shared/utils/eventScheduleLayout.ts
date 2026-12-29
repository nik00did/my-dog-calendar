import type { CalendarEvent } from "@src/domain"

export const DEFAULT_SCHEDULE_DURATION_MINUTES = 60
export const MINUTES_PER_DAY = 24 * 60

export type ScheduleSegmentLayout = {
    topFraction: number
    heightFraction: number
}

export function effectiveDurationMinutes(event: CalendarEvent): number {
    return event.durationMinutes ?? DEFAULT_SCHEDULE_DURATION_MINUTES
}

export function eventTravelMinutes(event: CalendarEvent): number {
    const travel = event.travelMinutes

    return travel !== undefined && travel >= 1 ? travel : 0
}

function eventStartDate(event: CalendarEvent): Date {
    return new Date(event.dateTime)
}

export function eventDepartDate(event: CalendarEvent): Date {
    const start = eventStartDate(event)
    const travel = eventTravelMinutes(event)

    if (travel < 1)
        return start

    return new Date(start.getTime() - travel * 60_000)
}

export function localMinutesFromMidnight(date: Date): number {
    return date.getHours() * 60 + date.getMinutes()
}

export function travelSegmentLayout(
    event: CalendarEvent,
): ScheduleSegmentLayout | undefined {
    const travel = eventTravelMinutes(event)

    if (travel < 1)
        return undefined

    const top = localMinutesFromMidnight(eventDepartDate(event)) / MINUTES_PER_DAY

    return {
        topFraction: top,
        heightFraction: travel / MINUTES_PER_DAY,
    }
}

export function eventSegmentLayout(event: CalendarEvent): ScheduleSegmentLayout {
    const duration = effectiveDurationMinutes(event)
    const top =
        localMinutesFromMidnight(eventStartDate(event)) / MINUTES_PER_DAY

    return {
        topFraction: top,
        heightFraction: duration / MINUTES_PER_DAY,
    }
}

export function scheduleFocusMinutes(event: CalendarEvent): number {
    if (eventTravelMinutes(event) >= 1)
        return localMinutesFromMidnight(eventDepartDate(event))

    return localMinutesFromMidnight(eventStartDate(event))
}

export function firstScheduleFocusMinutes(
    events: readonly CalendarEvent[],
): number | undefined {
    if (events.length === 0)
        return undefined

    const sorted = [...events].sort((left, right) =>
        left.dateTime.localeCompare(right.dateTime),
    )

    return scheduleFocusMinutes(sorted[0]!)
}

export function segmentLayoutStyle(
    layout: ScheduleSegmentLayout,
): { top: string; height: string } {
    return {
        top: `${layout.topFraction * 100}%`,
        height: `${layout.heightFraction * 100}%`,
    }
}