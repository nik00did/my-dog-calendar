import { emptySnapshot, type CalendarSnapshot } from "./snapshot.js"

export type SnapshotStore = {
    load(): Promise<CalendarSnapshot>
    save(snapshot: CalendarSnapshot): Promise<CalendarSnapshot>
}

export function createMemorySnapshotStore(): SnapshotStore {
    let snapshot = emptySnapshot()

    return {
        async load(): Promise<CalendarSnapshot> {
            return snapshot
        },
        async save(next: CalendarSnapshot): Promise<CalendarSnapshot> {
            snapshot = next

            return snapshot
        },
    }
}
