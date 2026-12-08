import Text from "@src/shared/ui/atoms/Text"
import NavItem, { type NavEntry } from "@src/shared/ui/molecules/NavItem"
import styles from "./DesktopSidebar.module.css"

type DesktopSidebarProps = {
    items: readonly NavEntry[]
    title: string
    subtitle?: string
}

function DesktopSidebar({
    items,
    title,
    subtitle,
}: DesktopSidebarProps) {
    return (
        <aside className={styles.sidebar} aria-label="Primary">
            <div className={styles.brand}>
                <Text as="p" size="lg" weight="semibold">
                    {title}
                </Text>
                {subtitle ? (
                    <Text as="p" size="sm" tone="muted">
                        {subtitle}
                    </Text>
                ) : null}
            </div>
            <nav className={styles.nav}>
                {items.map((item) => (
                    <NavItem
                        key={item.id}
                        to={item.path}
                        label={item.label}
                        icon={item.icon}
                        layout="rail"
                        end={item.end}
                    />
                ))}
            </nav>
        </aside>
    )
}

export default DesktopSidebar
