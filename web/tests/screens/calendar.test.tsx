import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router-dom"
import CalendarStoreProvider from "@src/app/providers/CalendarStoreProvider"
import CalendarScreen from "@src/screens/calendar"
import { createCalendarEvent, createMyDog } from "@src/domain"
import {
    earliestEventOnDay,
    occupiedDaysFromEvents,
} from "@src/screens/calendar/helpers.ts"
import { formatMonthTitle, shiftMonth } from "@src/shared/ui/organisms/MonthCalendar/helpers.ts"
import { createLocalStorageCalendarStore } from "@src/storage"

describe("occupiedDaysFromEvents", () => {
    it("groups walk and training markers by local day", () => {
        const noon = new Date(2025, 4, 6, 12)
        const later = new Date(2025, 4, 6, 18)
        const training = new Date(2025, 4, 10, 9)

        const days = occupiedDaysFromEvents([
            createCalendarEvent({ dateTime: noon.toISOString() }),
            createCalendarEvent({
                dateTime: later.toISOString(),
                type: "training",
            }),
            createCalendarEvent({
                dateTime: training.toISOString(),
                type: "training",
            }),
        ])

        expect(days).toEqual([
            { date: "2025-05-06", kinds: ["walk", "training"] },
            { date: "2025-05-10", kinds: ["training"] },
        ])
    })
})

describe("earliestEventOnDay", () => {
    it("returns the earliest event on that local day", () => {
        const later = createCalendarEvent({
            dateTime: new Date(2026, 4, 6, 15).toISOString(),
        })
        const earlier = createCalendarEvent({
            dateTime: new Date(2026, 4, 6, 9).toISOString(),
            type: "training",
        })
        const otherDay = createCalendarEvent({
            dateTime: new Date(2026, 4, 7, 9).toISOString(),
        })

        expect(
            earliestEventOnDay([later, earlier, otherDay], "2026-05-06")?.id,
        ).toBe(earlier.id)
        expect(earliestEventOnDay([later, earlier], "2026-05-08")).toBeUndefined()
    })
})

describe("CalendarScreen", () => {
    beforeEach(() => {
        localStorage.clear()
    })

    it("shows the current month and moves to the next one", async () => {
        const user = userEvent.setup()
        const title = new Date().toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
        })

        render(
            <MemoryRouter>
                <CalendarStoreProvider>
                    <CalendarScreen />
                </CalendarStoreProvider>
            </MemoryRouter>,
        )

        expect(screen.getByRole("heading", { name: "Calendar" })).toBeInTheDocument()
        expect(screen.getByRole("heading", { name: title })).toBeInTheDocument()

        await waitFor(() => {
            expect(
                screen.getByRole("gridcell", { current: "date" }),
            ).toBeInTheDocument()
        })

        await user.click(screen.getByRole("gridcell", { current: "date" }))
        expect(
            screen.getByRole("gridcell", { current: "date" }),
        ).toHaveAttribute("aria-pressed", "true")

        await user.click(screen.getByRole("button", { name: "Previous month" }))

        const now = new Date()
        const previous = shiftMonth(now.getFullYear(), now.getMonth(), -1)

        expect(
            screen.getByRole("heading", {
                name: formatMonthTitle(previous.year, previous.month),
            }),
        ).toBeInTheDocument()

        await user.click(screen.getByRole("button", { name: "Next month" }))
        await user.click(screen.getByRole("button", { name: "Next month" }))

        const next = shiftMonth(now.getFullYear(), now.getMonth(), 1)

        expect(
            screen.getByRole("heading", { name: formatMonthTitle(next.year, next.month) }),
        ).toBeInTheDocument()
    })

    it("reads occupancy from the calendar store", async () => {
        const store = createLocalStorageCalendarStore()
        const dog = createMyDog({ name: "Nala" })
        const when = new Date()
        when.setHours(15, 0, 0, 0)

        await store.saveMyDog(dog)
        await store.saveEvent(
            createCalendarEvent({
                dateTime: when.toISOString(),
                myDogIds: [dog.id],
                type: "walk",
            }),
        )

        render(
            <MemoryRouter>
                <CalendarStoreProvider store={store}>
                    <CalendarScreen />
                </CalendarStoreProvider>
            </MemoryRouter>,
        )

        await waitFor(() => {
            expect(
                screen
                    .getByRole("gridcell", { current: "date" })
                    .querySelector("[data-kind=walk]"),
            ).toBeTruthy()
        })
    })
})
