import type { CalendarEvent, CalendarSnapshot, DogFriend, MyDog } from "@src/domain"

export type StorageLike = Pick<Storage, "getItem" | "setItem">

export type CalendarStore = {
    load(): Promise<CalendarSnapshot>
    saveMyDog(dog: MyDog): Promise<CalendarSnapshot>
    removeMyDog(id: string): Promise<CalendarSnapshot>
    saveDogFriend(friend: DogFriend): Promise<CalendarSnapshot>
    removeDogFriend(id: string): Promise<CalendarSnapshot>
    saveEvent(event: CalendarEvent): Promise<CalendarSnapshot>
    removeEvent(id: string): Promise<CalendarSnapshot>
}
