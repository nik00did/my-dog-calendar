import { Fragment, useLayoutEffect, useRef } from "react"
import Text from "@src/shared/ui/atoms/Text"
import ScheduleEventBlock from "@src/shared/ui/molecules/ScheduleEventBlock"
import ScheduleTravelBlock from "@src/shared/ui/molecules/ScheduleTravelBlock"
import { formatHourLabel } from "@src/shared/utils/eventDisplay.ts"
import {
    eventSegmentLayout,
    eventTravelMinutes,
    firstScheduleFocusMinutes,
    travelSegmentLayout,
} from "@src/shared/utils/eventScheduleLayout.ts"
import { ALL_DAY_HOURS } from "@src/shared/utils/daySchedule.ts"
import { joinClassNames } from "@src/shared/utils"
import { scrollMinutesIntoTimeline } from "./helpers.ts"
import type { DayScheduleTimelineProps } from "./types.ts"
import styles from "./DayScheduleTimeline.module.css"

function DayScheduleTimeline({
    events,
    interactive,
    onOpenEvent,
    className,
}: DayScheduleTimelineProps) {
    const timelineRef = useRef<HTMLElement>(null)
    const focusMinutes = firstScheduleFocusMinutes(events)

    useLayoutEffect(() => {
        const container = timelineRef.current

        if (!container || focusMinutes === undefined)
            return

        scrollMinutesIntoTimeline(container, focusMinutes)
    }, [focusMinutes])

    const sortedEvents = [...events].sort((left, right) =>
        left.dateTime.localeCompare(right.dateTime),
    )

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
                        <div
                            className={styles.hourCell}
                            style={{ gridRow: hour + 1 }}
                        >
                            <Text
                                as="span"
                                size="xs"
                                tone="muted"
                                className={styles.hourLabel}
                            >
                                {formatHourLabel(hour)}
                            </Text>
                        </div>
                        <div
                            className={styles.track}
                            style={{ gridRow: hour + 1 }}
                            aria-hidden
                        />
                    </div>
                ))}
                <div
                    className={styles.eventsLayer}
                    data-schedule-track
                >
                    {sortedEvents.map((event) => {
                        const travel = travelSegmentLayout(event)

                        return (
                            <Fragment key={event.id}>
                                {travel ? (
                                    <ScheduleTravelBlock
                                        layout={travel}
                                        minutes={eventTravelMinutes(event)}
                                    />
                                ) : null}
                                <ScheduleEventBlock
                                    event={event}
                                    layout={eventSegmentLayout(event)}
                                    interactive={interactive}
                                    onOpen={onOpenEvent}
                                />
                            </Fragment>
                        )
                    })}
                </div>
            </div>
        </section>
    )
}

export default DayScheduleTimeline