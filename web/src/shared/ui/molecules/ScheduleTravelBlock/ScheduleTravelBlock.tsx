import Text from "@src/shared/ui/atoms/Text"
import { formatDurationMinutes } from "@src/shared/utils/eventDisplay.ts"
import { segmentLayoutStyle } from "@src/shared/utils/eventScheduleLayout.ts"
import { joinClassNames } from "@src/shared/utils"
import type { ScheduleTravelBlockProps } from "./types.ts"
import styles from "./ScheduleTravelBlock.module.css"

function ScheduleTravelBlock({
    layout,
    minutes,
    className,
}: ScheduleTravelBlockProps) {
    const durationLabel = formatDurationMinutes(minutes)

    return (
        <div
            className={joinClassNames(styles.segment, className)}
            style={segmentLayoutStyle(layout)}
            aria-hidden
        >
            <span className={styles.heading}>
                <Text as="span" size="xs" weight="medium" className={styles.label}>
                    Travel
                </Text>
                {durationLabel ? (
                    <Text as="span" size="xs" tone="muted" className={styles.duration}>
                        {durationLabel}
                    </Text>
                ) : null}
            </span>
        </div>
    )
}

export default ScheduleTravelBlock