import type { IconName } from "@src/shared/ui/atoms/Icon"

export type AppNavId = "home" | "calendar" | "dogs" | "notes"

export type AppNavItem = {
    id: AppNavId
    label: string
    path: string
    icon: IconName
}

const navigation = {
    items: [
        { id: "home", label: "Home", path: "/", icon: "home" },
        { id: "calendar", label: "Calendar", path: "/calendar", icon: "calendar" },
        { id: "dogs", label: "Dogs", path: "/dogs", icon: "dogs" },
        { id: "notes", label: "Notes", path: "/notes", icon: "notes" },
    ] satisfies readonly AppNavItem[],
} as const

export default navigation
