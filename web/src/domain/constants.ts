import type { CalendarEventType, SnapshotVersion } from "./types.ts"

export const SNAPSHOT_VERSION: SnapshotVersion = 1

export const CALENDAR_EVENT_TYPES: readonly CalendarEventType[] = [
    "walk",
    "training",
]

export const DEFAULT_EVENT_TYPE: CalendarEventType = "walk"
