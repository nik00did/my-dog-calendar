import type { CalendarEvent } from "@src/domain"

export type DayListEventCardProps = {
    event: CalendarEvent
    canMutate: boolean
    onEdit: (eventId: string) => void
    onDelete: (eventId: string) => void
    className?: string
}