import config from "@src/config"
import type { NavEntry } from "@src/shared/ui/molecules/NavItem"

export function getPrimaryNavItems(): NavEntry[] {
    return config.navigation.items.map((item) => ({
        ...item,
        end: item.path === "/",
    }))
}
