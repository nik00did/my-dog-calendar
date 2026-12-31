import { createContext, useContext, useEffect, useMemo, useState } from "react"
import { ensureValidSession, isAuthRequired } from "@src/auth"
import {
    createAppCalendarStore,
    isSyncingCalendarStore,
} from "@src/storage"
import type {
    CalendarStoreContextValue,
    CalendarStoreProviderProps,
} from "./types.ts"

const CalendarStoreContext = createContext<CalendarStoreContextValue | null>(
    null,
)

function CalendarStoreProvider({
    children,
    store: storeOverride,
}: CalendarStoreProviderProps) {
    const [revision, setRevision] = useState(0)
    const store = useMemo(() => {
        if (storeOverride)
            return storeOverride

        return createAppCalendarStore({
            onDataChange: () => {
                setRevision((current) => current + 1)
            },
        })
    }, [storeOverride])

    useEffect(() => {
        if (!isAuthRequired() || !ensureValidSession())
            return

        if (!isSyncingCalendarStore(store))
            return

        void store.hydrate()
    }, [store])

    const value = useMemo(
        () => ({
            store,
            revision,
        }),
        [store, revision],
    )

    return (
        <CalendarStoreContext.Provider value={value}>
            {children}
        </CalendarStoreContext.Provider>
    )
}

export function useCalendarStore() {
    const value = useContext(CalendarStoreContext)

    if (!value) {
        throw new Error(
            "useCalendarStore must be used within CalendarStoreProvider",
        )
    }

    return value.store
}

export function useCalendarStoreRevision(): number {
    const value = useContext(CalendarStoreContext)

    if (!value) {
        throw new Error(
            "useCalendarStoreRevision must be used within CalendarStoreProvider",
        )
    }

    return value.revision
}

export default CalendarStoreProvider