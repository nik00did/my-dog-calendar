import Text from "@src/shared/ui/atoms/Text"
import DayListEventCard from "@src/shared/ui/molecules/DayListEventCard"
import { formatEventCount } from "@src/shared/utils/eventDisplay.ts"
import { joinClassNames } from "@src/shared/utils"
import type { DayEventListProps } from "./types.ts"
import styles from "./DayEventList.module.css"

function DayEventList({
    events,
    canMutate,
    onEdit,
    onDelete,
    className,
}: DayEventListProps) {
    return (
        <section className={joinClassNames(styles.list, className)}>
            <Text as="p" size="sm" tone="muted" weight="medium">
                {formatEventCount(events.length)}
            </Text>
            <ul className={styles.items}>
                {events.map((event) => (
                    <li key={event.id}>
                        <DayListEventCard
                            event={event}
                            canMutate={canMutate}
                            onEdit={onEdit}
                            onDelete={onDelete}
                        />
                    </li>
                ))}
            </ul>
        </section>
    )
}

export default DayEventList