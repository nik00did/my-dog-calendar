import NavItem from "@src/shared/ui/molecules/NavItem"
import type { BottomTabBarProps } from "./types.ts"
import styles from "./BottomTabBar.module.css"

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
