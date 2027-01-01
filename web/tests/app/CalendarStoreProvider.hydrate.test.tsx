import { jest } from "@jest/globals"
import { render, screen, waitFor } from "@testing-library/react"
import { emptySnapshot } from "@src/domain"
import type { SyncingCalendarStore } from "@src/storage"

const isAuthRequired = jest.fn()
const ensureValidSession = jest.fn()

jest.unstable_mockModule("@src/auth", () => ({
    isAuthRequired,
    ensureValidSession,
    apiFetch: jest.fn(),
    authorizationHeader: () => undefined,
    redirectToLoginAfterUnauthorized: jest.fn(),
    apiBaseUrl: () => "",
    loginRedirectPath: (fromPath: string) =>
        `/login?from=${encodeURIComponent(fromPath.length > 0 ? fromPath : "/")}`,
    decodeJwtPayload: jest.fn(),
    isAccessTokenValid: jest.fn(),
    loginWithPassword: jest.fn(),
    clearAuthToken: jest.fn(),
    getAuthToken: jest.fn(),
    setAuthToken: jest.fn(),
}))

const CalendarStoreProvider = (
    await import("@src/app/providers/CalendarStoreProvider")
).default
const {
    useSnapshotReady,
    useCalendarStoreRevision,
    useEnsureSnapshotHydrated,
} = await import("@src/app/providers/CalendarStoreProvider")

function ReadyProbe() {
    const ready = useSnapshotReady()
    const revision = useCalendarStoreRevision()
    const hydrateAgain = useEnsureSnapshotHydrated()

    return (
        <div>
            <span>{ready ? "ready" : "loading"}</span>
            <span>rev-{revision}</span>
            <button type="button" onClick={() => void hydrateAgain()}>
                Hydrate again
            </button>
        </div>
    )
}

function createSyncingStore(): SyncingCalendarStore & {
    hydrate: ReturnType<typeof jest.fn>
    } {
    const hydrate = jest.fn(async () => {})

    return {
        load: async () => emptySnapshot(),
        replaceSnapshot: async (snapshot) => snapshot,
        saveMyDog: async (dog) => ({
            ...emptySnapshot(),
            myDogs: [dog],
        }),
        removeMyDog: async () => emptySnapshot(),
        saveDogFriend: async (friend) => ({
            ...emptySnapshot(),
            dogFriends: [friend],
        }),
        removeDogFriend: async () => emptySnapshot(),
        saveLocation: async () => emptySnapshot(),
        removeLocation: async () => emptySnapshot(),
        saveEvent: async () => emptySnapshot(),
        removeEvent: async () => emptySnapshot(),
        hydrate,
    }
}

describe("CalendarStoreProvider remote hydrate", () => {
    beforeEach(() => {
        isAuthRequired.mockReset()
        ensureValidSession.mockReset()
    })

    it("hydrates syncing stores when API auth is active", async () => {
        isAuthRequired.mockReturnValue(true)
        ensureValidSession.mockReturnValue(true)
        const store = createSyncingStore()

        render(
            <CalendarStoreProvider store={store}>
                <ReadyProbe />
            </CalendarStoreProvider>,
        )

        expect(screen.getByText("loading")).toBeInTheDocument()
        await waitFor(() => {
            expect(screen.getByText("ready")).toBeInTheDocument()
        })
        expect(store.hydrate).toHaveBeenCalled()
    })

    it("starts ready without hydrate when auth is not required", () => {
        isAuthRequired.mockReturnValue(false)
        ensureValidSession.mockReturnValue(false)
        const store = createSyncingStore()

        render(
            <CalendarStoreProvider store={store}>
                <ReadyProbe />
            </CalendarStoreProvider>,
        )

        expect(screen.getByText("ready")).toBeInTheDocument()
        expect(store.hydrate).not.toHaveBeenCalled()
    })
})