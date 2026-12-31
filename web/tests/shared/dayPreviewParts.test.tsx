import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import ThemeProvider from "@src/app/providers/ThemeProvider"
import { createCalendarEvent } from "@src/domain"
import DayListEventCard from "@src/shared/ui/molecules/DayListEventCard"
import DayPreviewHeader from "@src/shared/ui/molecules/DayPreviewHeader"
import EmptyDayPanel from "@src/shared/ui/molecules/EmptyDayPanel"
import ScheduleEventBlock from "@src/shared/ui/molecules/ScheduleEventBlock"
import ScheduleTravelBlock from "@src/shared/ui/molecules/ScheduleTravelBlock"

describe("day preview molecules", () => {
    it("renders EmptyDayPanel without add when showAdd is false", () => {
        render(
            <ThemeProvider>
                <EmptyDayPanel showAdd={false} onAdd={() => undefined} />
            </ThemeProvider>,
        )

        expect(screen.getByText("No events this day")).toBeInTheDocument()
        expect(
            screen.queryByRole("button", { name: "Add event" }),
        ).not.toBeInTheDocument()
    })

    it("hides the add button on DayPreviewHeader when showAdd is false", () => {
        render(
            <ThemeProvider>
                <DayPreviewHeader
                    title="Sunday"
                    view="list"
                    showAdd={false}
                    onBack={() => undefined}
                    onToggleView={() => undefined}
                    onAdd={() => undefined}
                />
            </ThemeProvider>,
        )

        expect(
            screen.queryByRole("button", { name: "Add event" }),
        ).not.toBeInTheDocument()
    })

    it("omits duration and actions on DayListEventCard when not needed", () => {
        const event = createCalendarEvent({
            dateTime: new Date(2026, 4, 17, 10, 0).toISOString(),
            durationMinutes: 0,
        })

        render(
            <ThemeProvider>
                <DayListEventCard
                    event={event}
                    canMutate={false}
                    onEdit={() => undefined}
                    onDelete={() => undefined}
                />
            </ThemeProvider>,
        )

        expect(screen.getByText("Walk")).toBeInTheDocument()
        expect(screen.queryByText("1 hr")).not.toBeInTheDocument()
        expect(
            screen.queryByRole("button", { name: "Edit" }),
        ).not.toBeInTheDocument()
    })

    it("renders schedule blocks for walk travel and interactive events", async () => {
        const user = userEvent.setup()
        const when = new Date(2026, 4, 17, 10, 0)
        const event = createCalendarEvent({
            dateTime: when.toISOString(),
            travelMinutes: 30,
            durationMinutes: 60,
        })
        const onOpen = jest.fn()

        render(
            <ThemeProvider>
                <ScheduleTravelBlock
                    layout={{ topFraction: 0.1, heightFraction: 0.05 }}
                    minutes={0}
                />
                <ScheduleEventBlock
                    event={event}
                    layout={{ topFraction: 0.2, heightFraction: 0.1 }}
                    interactive
                    onOpen={onOpen}
                />
            </ThemeProvider>,
        )

        await user.click(screen.getByRole("button", { name: /Walk/i }))
        expect(onOpen).toHaveBeenCalledWith(event.id)
    })

    it("omits a zero-minute duration label on training blocks", () => {
        const event = createCalendarEvent({
            dateTime: new Date(2026, 4, 17, 10, 0).toISOString(),
            type: "training",
            durationMinutes: 0,
        })

        render(
            <ThemeProvider>
                <ScheduleEventBlock
                    event={event}
                    layout={{ topFraction: 0.2, heightFraction: 0.1 }}
                    interactive={false}
                    onOpen={() => undefined}
                />
            </ThemeProvider>,
        )

        expect(screen.getByText("Training")).toBeInTheDocument()
        expect(screen.queryByText(/hr|min/)).not.toBeInTheDocument()
    })

    it("renders a non-interactive schedule event without a button", () => {
        const event = createCalendarEvent({
            dateTime: new Date(2026, 4, 17, 10, 0).toISOString(),
        })

        render(
            <ThemeProvider>
                <ScheduleEventBlock
                    event={event}
                    layout={{ topFraction: 0.2, heightFraction: 0.1 }}
                    interactive={false}
                    onOpen={() => undefined}
                />
            </ThemeProvider>,
        )

        expect(screen.queryByRole("button")).not.toBeInTheDocument()
        expect(screen.getByText("Walk")).toBeInTheDocument()
    })
})