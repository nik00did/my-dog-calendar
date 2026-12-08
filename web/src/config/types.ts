import type { IconName } from "@src/shared/ui/atoms/Icon"

export type AppNavId = "home" | "calendar" | "dogs" | "notes"

export type AppNavItem = {
    id: AppNavId
    label: string
    path: string
    icon: IconName
}
