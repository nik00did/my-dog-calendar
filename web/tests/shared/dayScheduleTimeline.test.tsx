import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import ThemeProvider from "@src/app/providers/ThemeProvider"
import { createCalendarEvent } from "@src/domain"
import DayScheduleTimeline from "@src/shared/ui/organisms/DayScheduleTimeline"
import { scrollHourIntoTimeline } from "@src/shared/ui/organisms/DayScheduleTimeline/helpers.ts"

describe("scrollHourIntoTimeline", () => {
    it("no-ops when the hour row is missing", () => {
        const container = document.createElement("section")
        container.scrollTop = 5

        scrollHourIntoTimeline(container, 99)

        expect(container.scrollTop).toBe(5)
    })

    it("scrolls the container toward the matching hour row", () => {
        const container = document.createElement("section")
        const row = document.createElement("div")
        row.setAttribute("data-hour", "10")
        Object.defineProperty(row, "offsetTop", { value: 400 })
        container.appendChild(row)

        scrollHourIntoTimeline(container, 10)

        expect(container.scrollTop).toBe(300)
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

        await user.click(
            screen.getByRole("button", { name: "Walk Lake" }),
        )

        expect(onOpen).toHaveBeenCalledWith(saved.id)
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