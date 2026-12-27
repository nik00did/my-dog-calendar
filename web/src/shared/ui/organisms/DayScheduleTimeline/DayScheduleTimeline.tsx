import { useLayoutEffect, useRef } from "react"
import Text from "@src/shared/ui/atoms/Text"
import ScheduleEventBlock from "@src/shared/ui/molecules/ScheduleEventBlock"
import { formatHourLabel } from "@src/shared/utils/eventDisplay.ts"
import {
    ALL_DAY_HOURS,
    eventHourKey,
    eventsInHour,
} from "@src/shared/utils/daySchedule.ts"
import { joinClassNames } from "@src/shared/utils"
import { scrollHourIntoTimeline } from "./helpers.ts"
import type { DayScheduleTimelineProps } from "./types.ts"
import styles from "./DayScheduleTimeline.module.css"

function DayScheduleTimeline({
    events,
    interactive,
    onOpenEvent,
    className,
}: DayScheduleTimelineProps) {
    const timelineRef = useRef<HTMLElement>(null)
    const firstHour =
        events.length > 0 ? eventHourKey(events[0]) : undefined

    useLayoutEffect(() => {
        const container = timelineRef.current

        if (!container || firstHour === undefined)
            return

        scrollHourIntoTimeline(container, firstHour)
    }, [firstHour])

    return (
        <section
            ref={timelineRef}
            className={joinClassNames(styles.timeline, className)}
            aria-label="Day schedule"
        >
            <div className={styles.grid}>
                {ALL_DAY_HOURS.map((hour) => (
                    <div
                        key={hour}
                        data-hour={hour}
                        className={styles.row}
                    >
                        <Text
                            as="span"
                            size="xs"
                            tone="muted"
                            className={styles.hourLabel}
                        >
                            {formatHourLabel(hour)}
                        </Text>
                        <div className={styles.track}>
                            <span className={styles.guide} aria-hidden />
                            <div className={styles.slots}>
                                {eventsInHour(events, hour).map((event) => (
                                    <ScheduleEventBlock
                                        key={event.id}
                                        event={event}
                                        interactive={interactive}
                                        onOpen={onOpenEvent}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    )
}

export default DayScheduleTimeline