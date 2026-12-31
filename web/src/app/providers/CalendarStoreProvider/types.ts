import type { ReactNode } from "react"
import type { CalendarStore } from "@src/storage"

export type CalendarStoreProviderProps = {
    children: ReactNode
    store?: CalendarStore
}

export type CalendarStoreContextValue = {
    store: CalendarStore
    revision: number
    snapshotReady: boolean
    ensureSnapshotHydrated: () => Promise<void>
}