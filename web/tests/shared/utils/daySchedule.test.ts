import { createCalendarEvent } from "@src/domain"
import {
    eventHourKey,
    eventsInHour,
    uniqueEventHours,
} from "@src/shared/utils/daySchedule.ts"

describe("daySchedule", () => {
    it("groups events by hour and returns sorted unique hour keys", () => {
        const morning = createCalendarEvent({
            dateTime: new Date(2026, 4, 17, 9).toISOString(),
        })
        const morningAgain = createCalendarEvent({
            dateTime: new Date(2026, 4, 17, 9, 30).toISOString(),
        })
        const afternoon = createCalendarEvent({
            dateTime: new Date(2026, 4, 17, 15).toISOString(),
        })

        expect(eventHourKey(morning)).toBe(9)
        expect(uniqueEventHours([afternoon, morning, morningAgain])).toEqual([
            9, 15,
        ])
        expect(
            eventsInHour([morning, afternoon, morningAgain], 9).map((e) => e.id),
        ).toEqual([morning.id, morningAgain.id])
        expect(eventsInHour([morning], 12)).toEqual([])
    })
})