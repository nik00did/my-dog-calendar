import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router-dom"
import ThemeProvider from "@src/app/providers/ThemeProvider"
import AppRouter from "@src/app/router"
import { createCalendarEvent } from "@src/domain"
import {
    eventsOnDay,
    formatDayTitle,
    isPastDateKey,
} from "@src/screens/dayPreview/helpers.ts"
import { localDateKey } from "@src/shared/utils"
import { createLocalStorageCalendarStore } from "@src/storage"
import { mockMatchMedia } from "../helpers/matchMedia.ts"

function renderApp(path: string) {
    mockMatchMedia(false)

    return render(
        <ThemeProvider>
            <MemoryRouter initialEntries={[path]}>
                <AppRouter />
            </MemoryRouter>
        </ThemeProvider>,
    )
}

describe("day preview helpers", () => {
    it("sorts events on a local day by time", () => {
        const later = createCalendarEvent({
            dateTime: new Date(2026, 4, 17, 15).toISOString(),
        })
        const earlier = createCalendarEvent({
            dateTime: new Date(2026, 4, 17, 9).toISOString(),
            type: "training",
        })

        expect(eventsOnDay([later, earlier], "2026-05-17").map((e) => e.id)).toEqual(
            [earlier.id, later.id],
        )
    })

    it("formats the header title", () => {
        expect(formatDayTitle("2026-05-17")).toBe("Sunday, May 17")
    })

    it("detects past calendar keys", () => {
        const today = new Date(2026, 4, 17)

        expect(isPastDateKey("2026-05-16", today)).toBe(true)
        expect(isPastDateKey("2026-05-17", today)).toBe(false)
    })
})

describe("DayPreviewScreen", () => {
    beforeEach(() => {
        localStorage.clear()
    })

    it("opens from a calendar day in list mode by default", async () => {
        const user = userEvent.setup()
        const today = localDateKey(new Date())
        const when = new Date()
        when.setHours(10, 0, 0, 0)
        createLocalStorageCalendarStore().saveEvent(
            createCalendarEvent({
                dateTime: when.toISOString(),
                location: "Riverside Park",
            }),
        )

        renderApp("/calendar")
        await user.click(screen.getByRole("gridcell", { current: "date" }))

        expect(
            screen.getByRole("heading", { name: formatDayTitle(today) }),
        ).toBeInTheDocument()
        expect(screen.getByText("1 event")).toBeInTheDocument()
        expect(screen.getByText("Walk")).toBeInTheDocument()
        expect(screen.getByText("Riverside Park")).toBeInTheDocument()
        expect(
            screen.getByRole("button", { name: "Show schedule" }),
        ).toBeInTheDocument()
    })

    it("switches to schedule mode with the full hour grid", async () => {
        const user = userEvent.setup()
        const when = new Date()
        when.setHours(10, 0, 0, 0)
        createLocalStorageCalendarStore().saveEvent(
            createCalendarEvent({
                dateTime: when.toISOString(),
                location: "Riverside Park",
            }),
        )

        renderApp(`/calendar/day/${localDateKey(when)}`)
        await user.click(screen.getByRole("button", { name: "Show schedule" }))

        expect(screen.getByLabelText("Day schedule")).toBeInTheDocument()
        expect(screen.getByText("00:00")).toBeInTheDocument()
        expect(screen.getByText("23:00")).toBeInTheDocument()
    })

    it("deletes an event from list mode", async () => {
        const user = userEvent.setup()
        const when = new Date()
        when.setHours(10, 0, 0, 0)

        createLocalStorageCalendarStore().saveEvent(
            createCalendarEvent({
                dateTime: when.toISOString(),
                location: "Lake",
            }),
        )

        renderApp(`/calendar/day/${localDateKey(when)}`)

        expect(screen.getByText("1 event")).toBeInTheDocument()
        expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument()

        await user.click(screen.getByRole("button", { name: "Delete" }))

        expect(screen.getByText("No events this day")).toBeInTheDocument()
        expect(createLocalStorageCalendarStore().load().events).toEqual([])
    })

    it("hides add actions on a past day", async () => {
        const past = "2020-01-15"

        renderApp(`/calendar/day/${past}`)

        expect(screen.getByText("No events this day")).toBeInTheDocument()
        expect(
            screen.queryByRole("button", { name: "Add event" }),
        ).not.toBeInTheDocument()
    })

    it("redirects invalid day params to the calendar", async () => {
        renderApp("/calendar/day/not-a-date")

        await waitFor(() => {
            expect(
                screen.getByRole("heading", { name: "Calendar" }),
            ).toBeInTheDocument()
        })
    })
})