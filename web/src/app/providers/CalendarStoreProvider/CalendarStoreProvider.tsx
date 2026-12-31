import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react"
import { ensureValidSession, isAuthRequired } from "@src/auth"
import {
    createAppCalendarStore,
    isSyncingCalendarStore,
    type CalendarStore,
} from "@src/storage"
import type {
    CalendarStoreContextValue,
    CalendarStoreProviderProps,
} from "./types.ts"

const CalendarStoreContext = createContext<CalendarStoreContextValue | null>(
    null,
)

function shouldHydrateRemoteSnapshot(store: CalendarStore): boolean {
    return (
        isAuthRequired() &&
        ensureValidSession() &&
        isSyncingCalendarStore(store)
    )
}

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

    const [snapshotReady, setSnapshotReady] = useState(
        () => !shouldHydrateRemoteSnapshot(store),
    )

    const ensureSnapshotHydrated = useCallback(async () => {
        if (!shouldHydrateRemoteSnapshot(store)) {
            setSnapshotReady(true)

            return
        }

        setSnapshotReady(false)

        try {
            if (isSyncingCalendarStore(store))
                await store.hydrate()
        } finally {
            setSnapshotReady(true)
        }
    }, [store])

    useEffect(() => {
        void ensureSnapshotHydrated()
    }, [ensureSnapshotHydrated])

    const value = useMemo(
        () => ({
            store,
            revision,
            snapshotReady,
            ensureSnapshotHydrated,
        }),
        [store, revision, snapshotReady, ensureSnapshotHydrated],
    )

    return (
        <CalendarStoreContext.Provider value={value}>
            {children}
        </CalendarStoreContext.Provider>
    )
}

function useCalendarStoreContext(): CalendarStoreContextValue {
    const value = useContext(CalendarStoreContext)

    if (!value) {
        throw new Error(
            "useCalendarStore must be used within CalendarStoreProvider",
        )
    }

    return value
}

export function useCalendarStore() {
    return useCalendarStoreContext().store
}

export function useCalendarStoreRevision(): number {
    return useCalendarStoreContext().revision
}

export function useSnapshotReady(): boolean {
    return useCalendarStoreContext().snapshotReady
}

export function useEnsureSnapshotHydrated(): () => Promise<void> {
    return useCalendarStoreContext().ensureSnapshotHydrated
}

export default CalendarStoreProvider