import type { CalendarEvent } from "@src/domain"
import {
    effectiveDurationMinutes,
    eventTravelMinutes,
} from "@src/shared/utils/eventScheduleLayout.ts"

function clockTimeFromDate(date: Date): string {
    const hours = String(date.getHours()).padStart(2, "0")
    const minutes = String(date.getMinutes()).padStart(2, "0")

    return `${hours}:${minutes}`
}

export function eventTypeLabel(type: CalendarEvent["type"]): string {
    return type === "walk" ? "Walk" : "Training"
}

export function eventSubtitle(event: CalendarEvent): string | undefined {
    if (event.type === "training" && event.notes?.trim())
        return event.notes.trim()

    return undefined
}

export function eventDurationLabel(event: CalendarEvent): string {
    const base = formatDurationMinutes(effectiveDurationMinutes(event))

    if (!base)
        return ""

    if (event.type !== "walk")
        return base

    const travel = eventTravelMinutes(event)

    if (travel < 1)
        return base

    const travelPart = formatDurationMinutes(travel)

    return `${base} (+ ${travelPart})`
}

export function formatDurationMinutes(totalMinutes: number): string {
    if (totalMinutes < 1)
        return ""

    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60

    if (hours === 0)
        return `${minutes} min`

    const hourLabel = hours === 1 ? "1 hr" : `${hours} hr`

    if (minutes === 0)
        return hourLabel

    return `${hourLabel} ${minutes} min`
}

export function formatEventCount(count: number): string {
    return count === 1 ? "1 event" : `${count} events`
}

export function formatHourLabel(hour: number): string {
    return `${String(hour).padStart(2, "0")}:00`
}

export function eventClockLabel(event: CalendarEvent): string {
    return clockTimeFromDate(new Date(event.dateTime))
}