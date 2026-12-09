import { emptySnapshot, isCalendarSnapshot } from "@src/domain"
import type { CalendarSnapshot } from "@src/domain"

export function parseSnapshot(raw: string | null): CalendarSnapshot {
    if (!raw)
        return emptySnapshot()

    try {
        const parsed: unknown = JSON.parse(raw)

        if (!isCalendarSnapshot(parsed))
            return emptySnapshot()

        return parsed
    } catch {
        return emptySnapshot()
    }
}

export function serializeSnapshot(snapshot: CalendarSnapshot): string {
    return JSON.stringify(snapshot)
}

export function upsertById<T extends { id: string }>(items: T[], item: T): T[] {
    const index = items.findIndex((entry) => entry.id === item.id)

    if (index === -1)
        return [...items, item]

    const next = [...items]
    next[index] = item

    return next
}

export function removeById<T extends { id: string }>(items: T[], id: string): T[] {
    return items.filter((entry) => entry.id !== id)
}
