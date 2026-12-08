import NavItem, { type NavEntry } from "@src/shared/ui/molecules/NavItem"
import styles from "./BottomTabBar.module.css"

type BottomTabBarProps = {
    items: readonly NavEntry[]
}

function BottomTabBar({ items }: BottomTabBarProps) {
    return (
        <nav className={styles.bar} aria-label="Primary">
            {items.map((item) => (
                <NavItem
                    key={item.id}
                    to={item.path}
                    label={item.label}
                    icon={item.icon}
                    layout="tab"
                    end={item.end}
                />
            ))}
        </nav>
    )
}

export default BottomTabBar
