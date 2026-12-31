import { createContext, useContext, useMemo } from "react"
import { createLocalStorageCalendarStore } from "@src/storage"
import type {
    CalendarStoreContextValue,
    CalendarStoreProviderProps,
} from "./types.ts"

const CalendarStoreContext = createContext<CalendarStoreContextValue | null>(
    null,
)

function CalendarStoreProvider({
    children,
    store,
}: CalendarStoreProviderProps) {
    const value = useMemo(
        () => store ?? createLocalStorageCalendarStore(),
        [store],
    )

    return (
        <CalendarStoreContext.Provider value={value}>
            {children}
        </CalendarStoreContext.Provider>
    )
}

export function useCalendarStore(): CalendarStoreContextValue {
    const value = useContext(CalendarStoreContext)

    if (!value) {
        throw new Error(
            "useCalendarStore must be used within CalendarStoreProvider",
        )
    }

    return value
}

export default CalendarStoreProvider