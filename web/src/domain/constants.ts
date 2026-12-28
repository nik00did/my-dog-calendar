import type { CalendarEventType, SnapshotVersion } from "./types.ts"

export const SNAPSHOT_VERSION: SnapshotVersion = 1

export const CALENDAR_EVENT_TYPES: readonly CalendarEventType[] = [
    "walk",
    "training",
]

export const DEFAULT_EVENT_TYPE: CalendarEventType = "walk"

export const HTTP_URL_PREFIX = /^https?:\/\//i

export const GOOGLE_MAPS_API = {
    search: {
        url: "https://www.google.com/maps/search/",
        queryParams: {
            api: "1",
        },
    },
} as const
