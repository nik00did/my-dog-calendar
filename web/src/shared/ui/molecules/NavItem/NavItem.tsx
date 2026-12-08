import { NavLink } from "react-router-dom"
import Icon, { type IconName } from "@src/shared/ui/atoms/Icon"
import Text from "@src/shared/ui/atoms/Text"
import styles from "./NavItem.module.css"

/** Presentational nav entry — no app/config knowledge. */
export type NavEntry = {
    id: string
    path: string
    label: string
    icon: IconName
    end?: boolean
}

type NavItemProps = {
    to: string
    label: string
    icon: IconName
    layout?: "tab" | "rail"
    end?: boolean
}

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
