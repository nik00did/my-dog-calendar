import { OWNER_SUB } from "../auth/constants.js"
import {
    emptySnapshot,
    parseCalendarSnapshot,
    type CalendarSnapshot,
} from "../snapshot.js"
import type { SnapshotStore } from "../snapshotStore.js"
import { CALENDAR_DOCUMENT_ID, CalendarModel } from "./calendarModel.js"

async function loadDocument(id: string): Promise<CalendarSnapshot | undefined> {
    const doc = await CalendarModel.findById(id).lean().exec()

    if (!doc)
        return undefined

    return (
        parseCalendarSnapshot({
            version: doc.version,
            myDogs: doc.myDogs,
            dogFriends: doc.dogFriends,
            locations: doc.locations,
            events: doc.events,
        }) ?? undefined
    )
}

async function migrateLegacyDefaultToOwner(): Promise<CalendarSnapshot | undefined> {
    const legacy = await loadDocument(CALENDAR_DOCUMENT_ID)

    if (!legacy)
        return undefined

    await CalendarModel.replaceOne(
        { _id: OWNER_SUB },
        {
            _id: OWNER_SUB,
            version: legacy.version,
            myDogs: legacy.myDogs,
            dogFriends: legacy.dogFriends,
            locations: legacy.locations,
            events: legacy.events,
        },
        { upsert: true },
    )
    await CalendarModel.deleteOne({ _id: CALENDAR_DOCUMENT_ID })

    return legacy
}

export function createMongoSnapshotStore(): SnapshotStore {
    return {
        async load(ownerId: string): Promise<CalendarSnapshot> {
            let snapshot = await loadDocument(ownerId)

            if (!snapshot && ownerId === OWNER_SUB) 
                snapshot = await migrateLegacyDefaultToOwner()
            

            return snapshot ?? emptySnapshot()
        },
        async save(
            ownerId: string,
            snapshot: CalendarSnapshot,
        ): Promise<CalendarSnapshot> {
            await CalendarModel.replaceOne(
                { _id: ownerId },
                {
                    _id: ownerId,
                    version: snapshot.version,
                    myDogs: snapshot.myDogs,
                    dogFriends: snapshot.dogFriends,
                    locations: snapshot.locations,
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