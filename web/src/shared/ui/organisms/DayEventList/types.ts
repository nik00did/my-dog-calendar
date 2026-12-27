import type { CalendarEvent } from "@src/domain"

export type DayEventListProps = {
    events: readonly CalendarEvent[]
    canMutate: boolean
    onEdit: (eventId: string) => void
    onDelete: (eventId: string) => void
    className?: string
}