/**
 * Local-first snapshot sync (v1 LWW). Product rules: README «Minimal sync»;
 * architecture notes under `storage/` in `.cursor/architecture.md`.
 */
import type {
    CalendarEvent,
    CalendarSnapshot,
    DogFriend,
    MyDog,
    SavedLocation,
} from "@src/domain"
import {
    fetchRemoteSnapshot as defaultFetchRemoteSnapshot,
    putRemoteSnapshot as defaultPutRemoteSnapshot,
} from "./snapshotHttp.ts"
import { isSnapshotSyncPending, setSnapshotSyncPending } from "./syncPending.ts"
import type { CalendarStore, StorageLike, SyncingCalendarStore } from "./types.ts"

export type SnapshotHttpClient = {
    fetchRemoteSnapshot: typeof defaultFetchRemoteSnapshot
    putRemoteSnapshot: typeof defaultPutRemoteSnapshot
}

export type SyncingCalendarStoreDeps = {
    local: CalendarStore
    storage?: StorageLike
    onDataChange?: () => void
    http?: SnapshotHttpClient
}

async function pushLocalSnapshot(
    local: CalendarStore,
    storage: StorageLike,
    putRemoteSnapshot: SnapshotHttpClient["putRemoteSnapshot"],
): Promise<boolean> {
    const snapshot = await local.load()
    const result = await putRemoteSnapshot(snapshot)

    if (result.ok) {
        setSnapshotSyncPending(false, storage)

        return true
    }

    setSnapshotSyncPending(true, storage)

    return false
}

export function createSyncingCalendarStore(
    deps: SyncingCalendarStoreDeps,
): SyncingCalendarStore {
    const storage = deps.storage ?? localStorage
    const fetchRemoteSnapshot =
        deps.http?.fetchRemoteSnapshot ?? defaultFetchRemoteSnapshot
    const putRemoteSnapshot =
        deps.http?.putRemoteSnapshot ?? defaultPutRemoteSnapshot

    async function afterMutation<T>(snapshot: T): Promise<T> {
        setSnapshotSyncPending(true, storage)
        await pushLocalSnapshot(deps.local, storage, putRemoteSnapshot)
        deps.onDataChange?.()

        return snapshot
    }

    return {
        load() {
            return deps.local.load()
        },
        replaceSnapshot(snapshot: CalendarSnapshot) {
            return deps.local.replaceSnapshot(snapshot)
        },
        saveMyDog(dog: MyDog) {
            return deps.local.saveMyDog(dog).then(afterMutation)
        },
        removeMyDog(id: string) {
            return deps.local.removeMyDog(id).then(afterMutation)
        },
        saveDogFriend(friend: DogFriend) {
            return deps.local.saveDogFriend(friend).then(afterMutation)
        },
        removeDogFriend(id: string) {
            return deps.local.removeDogFriend(id).then(afterMutation)
        },
        saveLocation(location: SavedLocation) {
            return deps.local.saveLocation(location).then(afterMutation)
        },
        removeLocation(id: string) {
            return deps.local.removeLocation(id).then(afterMutation)
        },
        saveEvent(event: CalendarEvent) {
            return deps.local.saveEvent(event).then(afterMutation)
        },
        removeEvent(id: string) {
            return deps.local.removeEvent(id).then(afterMutation)
        },
        async hydrate(): Promise<void> {
            if (isSnapshotSyncPending(storage)) {
                await pushLocalSnapshot(deps.local, storage, putRemoteSnapshot)
                deps.onDataChange?.()

                return
            }

            const remote = await fetchRemoteSnapshot()

            if (!remote.ok) {
                deps.onDataChange?.()

                return
            }

            await deps.local.replaceSnapshot(remote.snapshot)
            setSnapshotSyncPending(false, storage)
            deps.onDataChange?.()
        },
    }
}