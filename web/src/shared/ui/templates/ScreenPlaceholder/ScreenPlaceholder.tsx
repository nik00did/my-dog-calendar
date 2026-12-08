import Text from "@src/shared/ui/atoms/Text"
import type { ScreenPlaceholderProps } from "./types.ts"
import styles from "./ScreenPlaceholder.module.css"

function ScreenPlaceholder({
    title,
    description,
}: ScreenPlaceholderProps) {
    return (
        <section className={styles.panel} aria-label={title}>
            <Text as="h1" size="xl" weight="semibold">
                {title}
            </Text>
            <Text as="p" tone="muted">
                {description}
            </Text>
        </section>
    )
}

export default ScreenPlaceholder
