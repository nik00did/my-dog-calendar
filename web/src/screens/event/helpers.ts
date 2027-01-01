import type { CalendarEvent, SavedLocation } from "@src/domain"
import type { SelectOption } from "@src/shared/ui/atoms/Select"
import { localDateKey } from "@src/shared/utils"
import {
    DEFAULT_EVENT_DURATION,
    DEFAULT_EVENT_TRAVEL,
    NONE_SELECT_OPTION,
} from "./constants.ts"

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

export function clockFromDurationMinutes(
    totalMinutes: number | undefined,
): string {
    if (totalMinutes === undefined || totalMinutes < 1)
        return ""

    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60

    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`
}

export function optionalDurationMinutesFromClock(
    clock: string,
): number | undefined {
    const trimmed = clock.trim()

    if (trimmed === "")
        return undefined

    const parsed = parseClockTime(trimmed)

    if (!parsed)
        return undefined

    const [hours, minutes] = parsed
    const total = hours * 60 + minutes

    if (total < 1)
        return undefined

    return total
}

export function clockTimeFromDate(date: Date): string {
    const hours = String(date.getHours()).padStart(2, "0")
    const minutes = String(date.getMinutes()).padStart(2, "0")

    return `${hours}:${minutes}`
}

export function locationSelectOptions(
    locations: readonly SavedLocation[],
): SelectOption[] {
    return [
        NONE_SELECT_OPTION,
        ...locations.map((item) => ({
            value: item.id,
            label: item.name,
        })),
    ]
}

export function formValuesFromEvent(event: CalendarEvent): {
    type: CalendarEvent["type"]
    date: string
    time: string
    duration: string
    travel: string
    location: string
    locationLink: string
    locationId: string
    notes: string
} {
    const when = new Date(event.dateTime)

    return {
        type: event.type,
        date: localDateKey(when),
        time: clockTimeFromDate(when),
        duration:
            clockFromDurationMinutes(event.durationMinutes) ||
            DEFAULT_EVENT_DURATION,
        travel:
            clockFromDurationMinutes(event.travelMinutes) ||
            DEFAULT_EVENT_TRAVEL,
        location: event.location ?? "",
        locationLink: event.locationLink ?? "",
        locationId: event.locationId ?? "",
        notes: event.notes ?? "",
    }
}
