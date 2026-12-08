import type { AppNavItem } from "./types.ts"

const navigation = {
    items: [
        { id: "home", label: "Home", path: "/", icon: "home" },
        { id: "calendar", label: "Calendar", path: "/calendar", icon: "calendar" },
        { id: "dogs", label: "Dogs", path: "/dogs", icon: "dogs" },
        { id: "notes", label: "Notes", path: "/notes", icon: "notes" },
    ] satisfies readonly AppNavItem[],
} as const

export default navigation
