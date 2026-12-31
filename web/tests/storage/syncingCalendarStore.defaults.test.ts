import { jest } from "@jest/globals"
import { emptySnapshot } from "@src/domain"

const apiFetch = jest.fn<
    (path: string, init?: RequestInit) => Promise<Response>
>()

jest.unstable_mockModule("@src/auth", () => ({
    apiFetch,
    authorizationHeader: () => undefined,
    redirectToLoginAfterUnauthorized: jest.fn(),
    apiBaseUrl: () => "",
    ensureValidSession: jest.fn(),
    isAuthRequired: jest.fn(),
    loginRedirectPath: (fromPath: string) =>
        `/login?from=${encodeURIComponent(fromPath.length > 0 ? fromPath : "/")}`,
    decodeJwtPayload: jest.fn(),
    isAccessTokenValid: jest.fn(),
    loginWithPassword: jest.fn(),
    clearAuthToken: jest.fn(),
    getAuthToken: jest.fn(),
    setAuthToken: jest.fn(),
}))

const { createSyncingCalendarStore } = await import(
    "@src/storage/syncingCalendarStore.ts"
)
const { createLocalStorageCalendarStore } = await import(
    "@src/storage/localStorage.ts"
)
const { setSnapshotSyncPending } = await import("@src/storage/syncPending.ts")

describe("syncing calendar store default HTTP client", () => {
    afterEach(() => {
        apiFetch.mockReset()
    })

    it("hydrates through snapshot HTTP when http deps are omitted", async () => {
        const { createMemoryStorage } = await import(
            "../helpers/memoryStorage.ts"
        )
        const memory = createMemoryStorage()
        const local = createLocalStorageCalendarStore(memory)
        const remote = emptySnapshot()
        apiFetch.mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => remote,
        } as Response)

        const onDataChange = jest.fn()
        const store = createSyncingCalendarStore({
            local,
            storage: memory,
            onDataChange,
        })

        await store.hydrate()

        expect(onDataChange).toHaveBeenCalled()
        expect(apiFetch).toHaveBeenCalledWith("/snapshot")
        await expect(store.load()).resolves.toEqual(remote)
    })

    it("notifies onDataChange when hydrate GET fails", async () => {
        const { createMemoryStorage } = await import(
            "../helpers/memoryStorage.ts"
        )
        const memory = createMemoryStorage()
        const local = createLocalStorageCalendarStore(memory)
        const onDataChange = jest.fn()
        apiFetch.mockResolvedValue({
            ok: false,
            status: 502,
        } as Response)

        const store = createSyncingCalendarStore({
            local,
            storage: memory,
            onDataChange,
        })

        await store.hydrate()

        expect(onDataChange).toHaveBeenCalled()
    })

    it("pushes pending local changes before hydrate returns", async () => {
        const { createMemoryStorage } = await import(
            "../helpers/memoryStorage.ts"
        )
        const memory = createMemoryStorage()
        const local = createLocalStorageCalendarStore(memory)
        const onDataChange = jest.fn()
        setSnapshotSyncPending(true, memory)
        apiFetch.mockResolvedValue({
            ok: true,
            status: 204,
        } as Response)

        const store = createSyncingCalendarStore({
            local,
            storage: memory,
            onDataChange,
        })

        await store.hydrate()

        expect(apiFetch).toHaveBeenCalledWith(
            "/snapshot",
            expect.objectContaining({ method: "PUT" }),
        )
        expect(onDataChange).toHaveBeenCalled()
    })
})