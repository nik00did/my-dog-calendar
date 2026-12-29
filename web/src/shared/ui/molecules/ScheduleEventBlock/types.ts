import type { CalendarEvent } from "@src/domain"
import type { ScheduleSegmentLayout } from "@src/shared/utils/eventScheduleLayout.ts"

export type ScheduleEventBlockProps = {
    event: CalendarEvent
    layout: ScheduleSegmentLayout
    interactive: boolean
    onOpen: (eventId: string) => void
    className?: string
}