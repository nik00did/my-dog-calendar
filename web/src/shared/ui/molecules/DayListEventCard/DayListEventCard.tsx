import { resolveLocationHref } from "@src/domain"
import Button from "@src/shared/ui/atoms/Button"
import Text from "@src/shared/ui/atoms/Text"
import AddressLink from "@src/shared/ui/molecules/AddressLink"
import {
    eventClockLabel,
    eventDurationLabel,
    eventTypeLabel,
} from "@src/shared/utils/eventDisplay.ts"
import { joinClassNames } from "@src/shared/utils"
import type { DayListEventCardProps } from "./types.ts"
import styles from "./DayListEventCard.module.css"

function DayListEventCard({
    event,
    canMutate,
    onEdit,
    onDelete,
    className,
}: DayListEventCardProps) {
    const durationLabel = eventDurationLabel(event)

    return (
        <article
            className={joinClassNames(
                styles.card,
                styles[event.type],
                className,
            )}
        >
            <div className={styles.main}>
                <time className={styles.time} dateTime={event.dateTime}>
                    <Text as="span" size="sm" weight="semibold">
                        {eventClockLabel(event)}
                    </Text>
                </time>
                <div className={styles.body}>
                    <div className={styles.titleRow}>
                        <Text as="h2" size="md" weight="semibold">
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
                    </div>
                    {event.location ? (
                        <AddressLink
                            as="p"
                            size="sm"
                            label={event.location}
                            href={
                                event.locationLink?.trim()
                                    ? resolveLocationHref(event.locationLink)
                                    : undefined
                            }
                        />
                    ) : null}
                </div>
            </div>
            {canMutate ? (
                <div className={styles.actions}>
                    <Button
                        type="button"
                        variant="ghost"
                        className={styles.edit}
                        onClick={() => onEdit(event.id)}
                    >
                        Edit
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        className={styles.delete}
                        onClick={() => onDelete(event.id)}
                    >
                        Delete
                    </Button>
                </div>
            ) : null}
        </article>
    )
}

export default DayListEventCard