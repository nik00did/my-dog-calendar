import Button from "@src/shared/ui/atoms/Button"
import Icon from "@src/shared/ui/atoms/Icon"
import Text from "@src/shared/ui/atoms/Text"
import { joinClassNames } from "@src/shared/utils"
import type { DayPreviewHeaderProps } from "./types.ts"
import styles from "./DayPreviewHeader.module.css"

function DayPreviewHeader({
    title,
    view,
    showAdd,
    className,
    onBack,
    onToggleView,
    onAdd,
}: DayPreviewHeaderProps) {
    const toggleLabel =
        view === "schedule" ? "Show list" : "Show schedule"
    const toggleIcon = view === "schedule" ? "list" : "calendar"

    return (
        <header className={joinClassNames(styles.header, className)}>
            <Button
                variant="icon"
                className={styles.iconButton}
                aria-label="Back"
                onClick={onBack}
            >
                <Icon name="chevronLeft" />
            </Button>
            <Text
                as="h1"
                size="lg"
                weight="semibold"
                className={styles.title}
            >
                {title}
            </Text>
            <div className={styles.actions}>
                <Button
                    variant="icon"
                    className={styles.iconButton}
                    aria-label={toggleLabel}
                    onClick={onToggleView}
                >
                    <Icon name={toggleIcon} />
                </Button>
                {showAdd ? (
                    <Button
                        variant="icon"
                        className={joinClassNames(
                            styles.iconButton,
                            styles.add,
                        )}
                        aria-label="Add event"
                        onClick={onAdd}
                    >
                        <Icon name="plus" />
                    </Button>
                ) : (
                    <span className={styles.iconSpacer} aria-hidden />
                )}
            </div>
        </header>
    )
}

export default DayPreviewHeader