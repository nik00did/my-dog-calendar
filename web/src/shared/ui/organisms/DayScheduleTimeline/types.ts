import type { CalendarEvent } from "@src/domain"

export type DayScheduleTimelineProps = {
    events: readonly CalendarEvent[]
    interactive: boolean
    onOpenEvent: (eventId: string) => void
    className?: string
}