import type { CalendarEvent } from "@src/domain"
import { localDateKey } from "@src/shared/utils"

const ISO_DATE_KEY = /^\d{4}-\d{2}-\d{2}$/

export function isIsoDateKey(value: string): boolean {
    return ISO_DATE_KEY.test(value)
}

export function resolveEventDate(
    dateParam: string | null,
    today: Date,
): string {
    if (dateParam && isIsoDateKey(dateParam))
        return dateParam

    return localDateKey(today)
}

export function parseClockTime(time: string): [number, number] | undefined {
    const match = /^(\d{1,2}):(\d{2})/.exec(time)

    if (!match)
        return undefined

    const hours = Number(match[1])
    const minutes = Number(match[2])

    if (hours > 23 || minutes > 59)
        return undefined

    return [hours, minutes]
}

export function eventDateTime(dateKey: string, time: string): string {
    const key = isIsoDateKey(dateKey) ? dateKey : localDateKey(new Date())
    const [year, month, day] = key.split("-").map(Number)
    const [hours, minutes] = parseClockTime(time) ?? [10, 0]

    return new Date(year, month - 1, day, hours, minutes, 0, 0).toISOString()
}

export function optionalText(value: string): string | undefined {
    const trimmed = value.trim()

    return trimmed === "" ? undefined : trimmed
}

export function clockTimeFromDate(date: Date): string {
    const hours = String(date.getHours()).padStart(2, "0")
    const minutes = String(date.getMinutes()).padStart(2, "0")

    return `${hours}:${minutes}`
}

export function formValuesFromEvent(event: CalendarEvent): {
    type: CalendarEvent["type"]
    date: string
    time: string
    location: string
    locationLink: string
    notes: string
} {
    const when = new Date(event.dateTime)

    return {
        type: event.type,
        date: localDateKey(when),
        time: clockTimeFromDate(when),
        location: event.location ?? "",
        locationLink: event.locationLink ?? "",
        notes: event.notes ?? "",
    }
}
