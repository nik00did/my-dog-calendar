import type { ScheduleSegmentLayout } from "@src/shared/utils/eventScheduleLayout.ts"

export type ScheduleTravelBlockProps = {
    layout: ScheduleSegmentLayout
    minutes: number
    className?: string
}