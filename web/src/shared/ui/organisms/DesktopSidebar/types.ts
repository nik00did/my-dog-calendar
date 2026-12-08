import type { NavEntry } from "@src/shared/ui/molecules/NavItem"

export type DesktopSidebarProps = {
    items: readonly NavEntry[]
    title: string
    subtitle?: string
}
