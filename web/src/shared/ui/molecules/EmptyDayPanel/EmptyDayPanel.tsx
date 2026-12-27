import Button from "@src/shared/ui/atoms/Button"
import Icon from "@src/shared/ui/atoms/Icon"
import Text from "@src/shared/ui/atoms/Text"
import { joinClassNames } from "@src/shared/utils"
import type { EmptyDayPanelProps } from "./types.ts"
import styles from "./EmptyDayPanel.module.css"

function EmptyDayPanel({
    showAdd,
    className,
    onAdd,
}: EmptyDayPanelProps) {
    return (
        <div className={joinClassNames(styles.panel, className)}>
            <div className={styles.inner}>
                <Icon name="calendar" className={styles.icon} />
                <Text size="md" weight="medium">
                    No events this day
                </Text>
                {showAdd ? (
                    <Button type="button" onClick={onAdd}>
                        Add event
                    </Button>
                ) : null}
            </div>
        </div>
    )
}

export default EmptyDayPanel