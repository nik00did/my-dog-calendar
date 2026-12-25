import {
    emptySnapshot,
    parseCalendarSnapshot,
    type CalendarSnapshot,
} from "../snapshot.js"
import type { SnapshotStore } from "../snapshotStore.js"
import { CALENDAR_DOCUMENT_ID, CalendarModel } from "./calendarModel.js"

export function createMongoSnapshotStore(): SnapshotStore {
    return {
        async load(): Promise<CalendarSnapshot> {
            const doc = await CalendarModel.findById(CALENDAR_DOCUMENT_ID)
                .lean()
                .exec()

            if (!doc)
                return emptySnapshot()

            return (
                parseCalendarSnapshot({
                    version: doc.version,
                    myDogs: doc.myDogs,
                    dogFriends: doc.dogFriends,
                    events: doc.events,
                }) ?? emptySnapshot()
            )
        },
        async save(snapshot: CalendarSnapshot): Promise<CalendarSnapshot> {
            await CalendarModel.replaceOne(
                { _id: CALENDAR_DOCUMENT_ID },
                {
                    _id: CALENDAR_DOCUMENT_ID,
                    version: snapshot.version,
                    myDogs: snapshot.myDogs,
                    dogFriends: snapshot.dogFriends,
                    events: snapshot.events,
                },
                { upsert: true },
            )

            return snapshot
        },
    }
}

export async function resetCalendarDocuments(): Promise<void> {
    await CalendarModel.deleteMany({})
}
