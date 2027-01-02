import mongoose from "mongoose"

export const CALENDAR_DOCUMENT_ID = "default"

export type CalendarDocument = {
    _id: string
    version: number
    myDogs: unknown[]
    dogFriends: unknown[]
    locations: unknown[]
    events: unknown[]
}

const calendarSchema = new mongoose.Schema<CalendarDocument>(
    {
        _id: { type: String, required: true },
        version: { type: Number, required: true },
        myDogs: { type: [mongoose.Schema.Types.Mixed], default: [] },
        dogFriends: { type: [mongoose.Schema.Types.Mixed], default: [] },
        locations: { type: [mongoose.Schema.Types.Mixed], default: [] },
        events: { type: [mongoose.Schema.Types.Mixed], default: [] },
    },
    {
        versionKey: false,
    },
)

const existingCalendarModel = mongoose.models.Calendar as
    | mongoose.Model<CalendarDocument>
    | undefined

export const CalendarModel: mongoose.Model<CalendarDocument> =
    existingCalendarModel ??
    mongoose.model<CalendarDocument>("Calendar", calendarSchema)
