import type { CalendarEvent, CalendarSnapshot, DogFriend, MyDog } from "@src/domain"

export type StorageLike = Pick<Storage, "getItem" | "setItem">

export type CalendarStore = {
    load(): CalendarSnapshot
    saveMyDog(dog: MyDog): CalendarSnapshot
    removeMyDog(id: string): CalendarSnapshot
    saveDogFriend(friend: DogFriend): CalendarSnapshot
    removeDogFriend(id: string): CalendarSnapshot
    saveEvent(event: CalendarEvent): CalendarSnapshot
    removeEvent(id: string): CalendarSnapshot
}
