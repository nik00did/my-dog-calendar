import type { CalendarEvent } from "@src/domain"
import type { DayPreviewViewMode } from "@src/shared/ui/molecules/DayPreviewHeader"
import { localDateKey } from "@src/shared/utils"
import { isIsoDateKey } from "@src/screens/event/helpers.ts"
import {
    eventClockLabel,
    eventTypeLabel,
    eventSubtitle,
    formatEventCount,
    formatHourLabel,
} from "@src/shared/utils/eventDisplay.ts"

export {
    eventClockLabel,
    eventTypeLabel,
    eventSubtitle,
    formatEventCount,
    formatHourLabel,
}

export type { DayPreviewViewMode }

export function eventsOnDay(
    events: readonly CalendarEvent[],
    isoDate: string,
): CalendarEvent[] {
    return events
        .filter((event) => localDateKey(new Date(event.dateTime)) === isoDate)
        .sort((left, right) => left.dateTime.localeCompare(right.dateTime))
}

export function formatDayTitle(isoDate: string): string {
    const [year, month, day] = isoDate.split("-").map(Number)

    return new Date(year, month - 1, day).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
    })
}

export function isPastDateKey(isoDate: string, today = new Date()): boolean {
    return isoDate < localDateKey(today)
}

export function canMutateDay(isoDate: string, today = new Date()): boolean {
    return !isPastDateKey(isoDate, today)
}

export {
    ALL_DAY_HOURS,
    eventHourKey,
    eventsInHour,
} from "@src/shared/utils/daySchedule.ts"

export function resolveDayParam(
    dateParam: string | undefined,
): string | undefined {
    if (dateParam && isIsoDateKey(dateParam))
        return dateParam

    return undefined
}
