import Text from "@src/shared/ui/atoms/Text"
import styles from "./ScreenPlaceholder.module.css"

type ScreenPlaceholderProps = {
    title: string
    description: string
}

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
