import config from "@src/config"
import { createLocalStorageCalendarStore } from "./localStorage.ts"
import { createSyncingCalendarStore } from "./syncingCalendarStore.ts"
import type { CalendarStore } from "./types.ts"

export type CreateAppCalendarStoreOptions = {
    onDataChange?: () => void
}

export function createAppCalendarStore(
    options: CreateAppCalendarStoreOptions = {},
): CalendarStore {
    const local = createLocalStorageCalendarStore()

    if (!config.api.url)
        return local

    return createSyncingCalendarStore({
        local,
        onDataChange: options.onDataChange,
    })
}