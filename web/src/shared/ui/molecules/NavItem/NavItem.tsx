import { NavLink } from "react-router-dom"
import Icon from "@src/shared/ui/atoms/Icon"
import Text from "@src/shared/ui/atoms/Text"
import type { NavItemProps } from "./types.ts"
import styles from "./NavItem.module.css"

function NavItem({
    to,
    label,
    icon,
    layout = "tab",
    end = false,
}: NavItemProps) {
    return (
        <NavLink
            to={to}
            end={end}
            className={({ isActive }) =>
                [
                    styles.item,
                    styles[`layout-${layout}`],
                    isActive ? styles.active : null,
                ]
                    .filter(Boolean)
                    .join(" ")
            }
        >
            <Icon name={icon} />
            <Text as="span" size={layout === "tab" ? "xs" : "sm"} weight="medium">
                {label}
            </Text>
        </NavLink>
    )
}

export default NavItem
