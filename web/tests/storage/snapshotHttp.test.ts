import { jest } from "@jest/globals"
import { emptySnapshot } from "@src/domain"

const apiFetch = jest.fn<
    (path: string, init?: RequestInit) => Promise<Response>
>()

jest.unstable_mockModule("@src/auth", () => ({
    apiFetch,
}))

const { fetchRemoteSnapshot, putRemoteSnapshot } = await import(
    "@src/storage/snapshotHttp.ts"
)

describe("snapshotHttp", () => {
    afterEach(() => {
        apiFetch.mockReset()
    })

    it("returns a remote snapshot when GET succeeds", async () => {
        const snapshot = emptySnapshot()
        apiFetch.mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => snapshot,
        } as Response)

        await expect(fetchRemoteSnapshot()).resolves.toEqual({
            ok: true,
            snapshot,
        })
        expect(apiFetch).toHaveBeenCalledWith("/snapshot")
    })

    it("maps GET network failures to status 0", async () => {
        apiFetch.mockRejectedValue(new Error("offline"))

        await expect(fetchRemoteSnapshot()).resolves.toEqual({
            ok: false,
            status: 0,
        })
    })

    it("maps non-ok GET responses to their HTTP status", async () => {
        apiFetch.mockResolvedValue({
            ok: false,
            status: 503,
        } as Response)

        await expect(fetchRemoteSnapshot()).resolves.toEqual({
            ok: false,
            status: 503,
        })
    })

    it("treats invalid JSON on GET as a failure", async () => {
        apiFetch.mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => {
                throw new Error("bad json")
            },
        } as unknown as Response)

        await expect(fetchRemoteSnapshot()).resolves.toEqual({
            ok: false,
            status: 200,
        })
    })

    it("normalizes a GET snapshot that omits locations", async () => {
        apiFetch.mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => ({
                version: 1,
                myDogs: [],
                dogFriends: [],
                events: [],
            }),
        } as Response)

        await expect(fetchRemoteSnapshot()).resolves.toEqual({
            ok: true,
            snapshot: emptySnapshot(),
        })
    })

    it("rejects GET bodies that are not calendar snapshots", async () => {
        apiFetch.mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => ({ nope: true }),
        } as Response)

        await expect(fetchRemoteSnapshot()).resolves.toEqual({
            ok: false,
            status: 200,
        })
    })

    it("PUTs the local snapshot when the server accepts it", async () => {
        apiFetch.mockResolvedValue({
            ok: true,
            status: 204,
        } as Response)
        const snapshot = emptySnapshot()

        await expect(putRemoteSnapshot(snapshot)).resolves.toEqual({ ok: true })
        expect(apiFetch).toHaveBeenCalledWith("/snapshot", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(snapshot),
        })
    })

    it("maps PUT failures and network errors", async () => {
        apiFetch.mockResolvedValue({
            ok: false,
            status: 500,
        } as Response)

        await expect(putRemoteSnapshot(emptySnapshot())).resolves.toEqual({
            ok: false,
            status: 500,
        })

        apiFetch.mockRejectedValue(new Error("offline"))

        await expect(putRemoteSnapshot(emptySnapshot())).resolves.toEqual({
            ok: false,
            status: 0,
        })
    })
})