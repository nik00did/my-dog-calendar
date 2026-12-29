import Icon from "@src/shared/ui/atoms/Icon"
import Text from "@src/shared/ui/atoms/Text"
import {
    eventSubtitle,
    eventTypeLabel,
    formatDurationMinutes,
} from "@src/shared/utils/eventDisplay.ts"
import {
    effectiveDurationMinutes,
    segmentLayoutStyle,
} from "@src/shared/utils/eventScheduleLayout.ts"
import { joinClassNames } from "@src/shared/utils"
import type { ScheduleEventBlockProps } from "./types.ts"
import styles from "./ScheduleEventBlock.module.css"

function ScheduleEventBlock({
    event,
    layout,
    interactive,
    onOpen,
    className,
}: ScheduleEventBlockProps) {
    const subtitle = eventSubtitle(event)
    const durationLabel = formatDurationMinutes(
        effectiveDurationMinutes(event),
    )
    const classes = joinClassNames(
        styles.block,
        styles.segment,
        styles[event.type],
        !interactive ? styles.static : null,
        className,
    )
    const content = (
        <>
            {event.type === "walk" ? (
                <span className={styles.badge} aria-hidden>
                    <Icon name="walk" />
                </span>
            ) : null}
            <span className={styles.copy}>
                <span className={styles.titleRow}>
                    <Text
                        as="span"
                        size="sm"
                        weight="semibold"
                        className={styles.title}
                    >
                        {eventTypeLabel(event.type)}
                    </Text>
                    {durationLabel ? (
                        <Text
                            as="span"
                            size="xs"
                            tone="muted"
                            className={styles.duration}
                        >
                            {durationLabel}
                        </Text>
                    ) : null}
                </span>
                {subtitle ? (
                    <Text as="span" size="xs" tone="muted" className={styles.subtitle}>
                        {subtitle}
                    </Text>
                ) : null}
                {event.location ? (
                    <span className={styles.location}>
                        <Icon name="location" className={styles.locationIcon} />
                        <Text as="span" size="xs" tone="muted">
                            {event.location}
                        </Text>
                    </span>
                ) : null}
            </span>
        </>
    )

    const position = segmentLayoutStyle(layout)

    if (!interactive) {
        return (
            <div className={classes} style={position}>
                {content}
            </div>
        )
    }

    return (
        <button
            type="button"
            className={classes}
            style={position}
            onClick={() => onOpen(event.id)}
        >
            {content}
        </button>
    )
}

export default ScheduleEventBlock