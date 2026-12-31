import config from "@src/config"
import type { StorageLike } from "./types.ts"

export function isSnapshotSyncPending(
    storage: StorageLike = localStorage,
): boolean {
    try {
        return storage.getItem(config.storage.syncPendingKey) === "1"
    } catch {
        return false
    }
}

export function setSnapshotSyncPending(
    pending: boolean,
    storage: StorageLike = localStorage,
): void {
    try {
        if (pending)
            storage.setItem(config.storage.syncPendingKey, "1")
        else
            storage.removeItem(config.storage.syncPendingKey)
    } catch {
        // ignore quota / privacy mode
    }
}