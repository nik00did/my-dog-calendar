import { emptySnapshot, type CalendarSnapshot } from "./snapshot.js"

export type SnapshotStore = {
    load(ownerId: string): Promise<CalendarSnapshot>
    save(
        ownerId: string,
        snapshot: CalendarSnapshot,
    ): Promise<CalendarSnapshot>
}

export function createMemorySnapshotStore(): SnapshotStore {
    const byOwner = new Map<string, CalendarSnapshot>()

    return {
        async load(ownerId: string): Promise<CalendarSnapshot> {
            return byOwner.get(ownerId) ?? emptySnapshot()
        },
        async save(
            ownerId: string,
            next: CalendarSnapshot,
        ): Promise<CalendarSnapshot> {
            byOwner.set(ownerId, next)

            return next
        },
    }
}
