import type { CalendarEvent } from "@src/domain"

export type ScheduleEventBlockProps = {
    event: CalendarEvent
    interactive: boolean
    onOpen: (eventId: string) => void
    className?: string
}