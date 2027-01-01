export type SnapshotVersion = 1

export type MyDog = {
    id: string
    name: string
    photo?: string
    notes?: string
}

export type DogFriend = {
    id: string
    name: string
    photo?: string
    traits: string[]
    ratings: Record<string, number>
    notes?: string
}

export type CalendarEventType = "walk" | "training"
export type EventStatus = "planned" | "done"
export type EventMood = "great" | "okay" | "tricky"

export type SavedLocation = {
    id: string
    name: string
    link?: string
}

export type CalendarEvent = {
    id: string
    type: CalendarEventType
    dateTime: string
    durationMinutes?: number
    travelMinutes?: number
    location?: string
    locationLink?: string
    locationId?: string
    myDogIds: string[]
    dogFriendIds: string[]
    status: EventStatus
    notes?: string
    takeaways?: string
    mood?: EventMood
    createdAt: string
    updatedAt: string
}

export type CalendarSnapshot = {
    version: SnapshotVersion
    myDogs: MyDog[]
    dogFriends: DogFriend[]
    locations: SavedLocation[]
    events: CalendarEvent[]
}
