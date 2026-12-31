import { createCalendarEvent } from "@src/domain"
import {
    eventDurationLabel,
    eventSubtitle,
    formatDurationMinutes,
} from "@src/shared/utils/eventDisplay.ts"

describe("formatDurationMinutes", () => {
    it("returns an empty label for sub-minute values", () => {
        expect(formatDurationMinutes(0)).toBe("")
    })
})

describe("eventSubtitle", () => {
    it("returns trimmed training notes", () => {
        const event = createCalendarEvent({
            dateTime: new Date(2026, 4, 17, 10, 0).toISOString(),
            type: "training",
            notes: "  Focus  ",
        })

        expect(eventSubtitle(event)).toBe("Focus")
    })
})

describe("eventDurationLabel", () => {
    it("returns empty when duration resolves to zero minutes", () => {
        const event = createCalendarEvent({
            dateTime: new Date(2026, 4, 17, 10, 0).toISOString(),
            durationMinutes: 0,
        })

        expect(eventDurationLabel(event)).toBe("")
    })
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