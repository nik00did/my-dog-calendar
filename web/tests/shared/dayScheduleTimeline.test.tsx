import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import ThemeProvider from "@src/app/providers/ThemeProvider"
import { createCalendarEvent } from "@src/domain"
import DayScheduleTimeline from "@src/shared/ui/organisms/DayScheduleTimeline"
import {
    scrollHourIntoTimeline,
    scrollMinutesIntoTimeline,
} from "@src/shared/ui/organisms/DayScheduleTimeline/helpers.ts"

describe("scrollHourIntoTimeline", () => {
    it("no-ops when the hour row is missing", () => {
        const container = document.createElement("section")
        container.scrollTop = 5

        scrollHourIntoTimeline(container, 99)

        expect(container.scrollTop).toBe(5)
    })

    it("scrolls the container toward the matching hour row", () => {
        const container = document.createElement("section")
        const track = document.createElement("div")
        track.setAttribute("data-schedule-track", "")
        Object.defineProperty(track, "offsetHeight", { value: 1440 })
        container.appendChild(track)

        scrollHourIntoTimeline(container, 10)

        expect(container.scrollTop).toBe(600 - 100)
    })

    it("scrolls by minutes within the day track", () => {
        const container = document.createElement("section")
        const track = document.createElement("div")
        track.setAttribute("data-schedule-track", "")
        Object.defineProperty(track, "offsetHeight", { value: 1440 })
        container.appendChild(track)

        scrollMinutesIntoTimeline(container, 9 * 60 + 30)

        expect(container.scrollTop).toBe(570 - 100)
    })
})

describe("DayScheduleTimeline", () => {
    it("renders the hour grid with no events without scrolling", () => {
        const onOpen = jest.fn()

        render(
            <ThemeProvider>
                <DayScheduleTimeline
                    events={[]}
                    interactive
                    onOpenEvent={onOpen}
                />
            </ThemeProvider>,
        )

        expect(screen.getByLabelText("Day schedule")).toBeInTheDocument()
        expect(screen.getByText("00:00")).toBeInTheDocument()
        expect(onOpen).not.toHaveBeenCalled()
    })

    it("opens an interactive event from the timeline", async () => {
        const user = userEvent.setup()
        const when = new Date(2026, 4, 17, 10, 0, 0, 0)
        const saved = createCalendarEvent({
            dateTime: when.toISOString(),
            location: "Lake",
        })
        const onOpen = jest.fn()

        render(
            <ThemeProvider>
                <DayScheduleTimeline
                    events={[saved]}
                    interactive
                    onOpenEvent={onOpen}
                />
            </ThemeProvider>,
        )

        expect(screen.getByText("1 hr")).toBeInTheDocument()

        await user.click(
            screen.getByRole("button", { name: "Walk 1 hr Lake" }),
        )

        expect(onOpen).toHaveBeenCalledWith(saved.id)
    })

    it("renders a non-interactive travel segment when travel minutes are set", () => {
        const when = new Date(2026, 4, 17, 10, 0, 0, 0)
        const saved = createCalendarEvent({
            dateTime: when.toISOString(),
            travelMinutes: 30,
            durationMinutes: 60,
        })

        render(
            <ThemeProvider>
                <DayScheduleTimeline
                    events={[saved]}
                    interactive
                    onOpenEvent={jest.fn()}
                />
            </ThemeProvider>,
        )

        expect(screen.getByText("Travel")).toBeInTheDocument()
        expect(screen.getByText("30 min")).toBeInTheDocument()

        const travelSegment = screen.getByText("Travel").closest("div")

        expect(travelSegment).toHaveAttribute("aria-hidden", "true")
        expect(
            screen.queryByRole("button", { name: /travel/i }),
        ).not.toBeInTheDocument()
    })

    it("renders a read-only block when not interactive", () => {
        const when = new Date(2026, 4, 17, 10, 0, 0, 0)
        const saved = createCalendarEvent({
            dateTime: when.toISOString(),
            type: "training",
            notes: "Recall",
        })

        render(
            <ThemeProvider>
                <DayScheduleTimeline
                    events={[saved]}
                    interactive={false}
                    onOpenEvent={jest.fn()}
                />
            </ThemeProvider>,
        )

        expect(screen.getByText("Training")).toBeInTheDocument()
        expect(screen.getByText("Recall")).toBeInTheDocument()
        expect(
            screen.queryByRole("button", { name: /training/i }),
        ).not.toBeInTheDocument()
    })
})