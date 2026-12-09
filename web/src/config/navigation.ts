import type { AppNavigation } from "./types.ts"

const navigation: AppNavigation = {
    items: [
        { id: "home", label: "Home", path: "/", icon: "home" },
        { id: "calendar", label: "Calendar", path: "/calendar", icon: "calendar" },
        { id: "dogs", label: "Dogs", path: "/dogs", icon: "dogs" },
        { id: "notes", label: "Notes", path: "/notes", icon: "notes" },
    ],
}

export default navigation
