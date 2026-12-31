import config from "@src/config"
import {
    isSnapshotSyncPending,
    setSnapshotSyncPending,
    type StorageLike,
} from "@src/storage"
import { createMemoryStorage } from "../helpers/memoryStorage.ts"

describe("snapshot sync pending flag", () => {
    it("is false when the key is missing", () => {
        const memory = createMemoryStorage()

        expect(isSnapshotSyncPending(memory)).toBe(false)
    })

    it("is true only when the key is the literal 1", () => {
        const memory = createMemoryStorage()

        setSnapshotSyncPending(true, memory)
        expect(isSnapshotSyncPending(memory)).toBe(true)
        expect(memory.getItem(config.storage.syncPendingKey)).toBe("1")
    })

    it("clears the key when pending is set to false", () => {
        const memory = createMemoryStorage()

        setSnapshotSyncPending(true, memory)
        setSnapshotSyncPending(false, memory)

        expect(isSnapshotSyncPending(memory)).toBe(false)
        expect(memory.getItem(config.storage.syncPendingKey)).toBeNull()
    })

    it("treats storage failures as not pending", () => {
        const broken: StorageLike = {
            getItem: () => {
                throw new Error("blocked")
            },
            setItem: () => {
                throw new Error("blocked")
            },
            removeItem: () => {
                throw new Error("blocked")
            },
        }

        expect(isSnapshotSyncPending(broken)).toBe(false)
        expect(() => setSnapshotSyncPending(true, broken)).not.toThrow()
    })
})