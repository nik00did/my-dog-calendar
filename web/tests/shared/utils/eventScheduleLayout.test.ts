import { createCalendarEvent } from "@src/domain"
import { formatDurationMinutes } from "@src/shared/utils/eventDisplay.ts"
import {
    DEFAULT_SCHEDULE_DURATION_MINUTES,
    effectiveDurationMinutes,
    eventSegmentLayout,
    firstScheduleFocusMinutes,
    scheduleFocusMinutes,
    travelSegmentLayout,
} from "@src/shared/utils/eventScheduleLayout.ts"

describe("formatDurationMinutes", () => {
    it("formats minutes, hours, and combined durations", () => {
        expect(formatDurationMinutes(30)).toBe("30 min")
        expect(formatDurationMinutes(60)).toBe("1 hr")
        expect(formatDurationMinutes(80)).toBe("1 hr 20 min")
        expect(formatDurationMinutes(120)).toBe("2 hr")
    })
})

describe("eventScheduleLayout", () => {
    it("uses a 60 minute default duration for layout", () => {
        const bare = createCalendarEvent({
            dateTime: new Date(2026, 4, 17, 10, 0).toISOString(),
        })

        expect(effectiveDurationMinutes(bare)).toBe(
            DEFAULT_SCHEDULE_DURATION_MINUTES,
        )
        expect(eventSegmentLayout(bare).heightFraction).toBe(60 / (24 * 60))
    })

    it("lays out travel before the event start", () => {
        const when = new Date(2026, 4, 17, 10, 0)
        const event = createCalendarEvent({
            dateTime: when.toISOString(),
            durationMinutes: 60,
            travelMinutes: 30,
        })

        const travel = travelSegmentLayout(event)
        const main = eventSegmentLayout(event)

        expect(travel?.topFraction).toBe((9 * 60 + 30) / (24 * 60))
        expect(travel?.heightFraction).toBe(30 / (24 * 60))
        expect(main.topFraction).toBe((10 * 60) / (24 * 60))
        expect(main.heightFraction).toBe(60 / (24 * 60))
        expect(scheduleFocusMinutes(event)).toBe(9 * 60 + 30)
    })

    it("focuses the first event by depart time when travel exists", () => {
        const earlier = createCalendarEvent({
            dateTime: new Date(2026, 4, 17, 11, 0).toISOString(),
            travelMinutes: 15,
        })
        const later = createCalendarEvent({
            dateTime: new Date(2026, 4, 17, 8, 0).toISOString(),
        })

        expect(firstScheduleFocusMinutes([earlier, later])).toBe(8 * 60)
        expect(firstScheduleFocusMinutes([earlier])).toBe(10 * 60 + 45)
    })
})