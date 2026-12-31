import type { IconName } from "@src/shared/ui/atoms/Icon"

export type AppNavId = "home" | "calendar" | "dogs" | "notes"

export type AppNavItem = {
    id: AppNavId
    label: string
    path: string
    icon: IconName
}

export type AppBreakpoints = {
    shellPx: number
    shellDesktopMediaQuery: string
}

export type AppNavigation = {
    items: readonly AppNavItem[]
}

export type AppStorage = {
    key: string
    syncPendingKey: string
}

export type AppAuth = {
    storageKey: string
}

export type AppApi = {
    url: string
}

export type AppConfig = {
    breakpoints: AppBreakpoints
    navigation: AppNavigation
    storage: AppStorage
    auth: AppAuth
    api: AppApi
}
