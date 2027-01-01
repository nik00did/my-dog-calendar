import type {
    CalendarEvent,
    CalendarSnapshot,
    DogFriend,
    MyDog,
    SavedLocation,
} from "@src/domain"

export type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">

export type CalendarStore = {
    load(): Promise<CalendarSnapshot>
    replaceSnapshot(snapshot: CalendarSnapshot): Promise<CalendarSnapshot>
    saveMyDog(dog: MyDog): Promise<CalendarSnapshot>
    removeMyDog(id: string): Promise<CalendarSnapshot>
    saveDogFriend(friend: DogFriend): Promise<CalendarSnapshot>
    removeDogFriend(id: string): Promise<CalendarSnapshot>
    saveLocation(location: SavedLocation): Promise<CalendarSnapshot>
    removeLocation(id: string): Promise<CalendarSnapshot>
    saveEvent(event: CalendarEvent): Promise<CalendarSnapshot>
    removeEvent(id: string): Promise<CalendarSnapshot>
}

export type SyncingCalendarStore = CalendarStore & {
    hydrate(): Promise<void>
}

export function isSyncingCalendarStore(
    store: CalendarStore,
): store is SyncingCalendarStore {
    return typeof (store as SyncingCalendarStore).hydrate === "function"
}
