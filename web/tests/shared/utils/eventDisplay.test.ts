import { createCalendarEvent } from "@src/domain"
import { eventDurationLabel } from "@src/shared/utils/eventDisplay.ts"

describe("eventDurationLabel", () => {
    it("shows default duration when minutes are omitted", () => {
        const event = createCalendarEvent({
            dateTime: new Date(2026, 4, 17, 10, 0).toISOString(),
        })

        expect(eventDurationLabel(event)).toBe("1 hr")
    })

    it("appends walk travel time in parentheses", () => {
        const event = createCalendarEvent({
            dateTime: new Date(2026, 4, 17, 10, 0).toISOString(),
            travelMinutes: 30,
        })

        expect(eventDurationLabel(event)).toBe("1 hr (+ 30 min)")
    })

    it("omits travel suffix for training even when travel is set", () => {
        const event = createCalendarEvent({
            dateTime: new Date(2026, 4, 17, 10, 0).toISOString(),
            type: "training",
            durationMinutes: 90,
            travelMinutes: 30,
        })

        expect(eventDurationLabel(event)).toBe("1 hr 30 min")
    })
})