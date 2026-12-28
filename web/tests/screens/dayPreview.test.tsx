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

    it("renders the location as a link when locationLink is set", async () => {
        const user = userEvent.setup()
        const when = new Date()
        when.setHours(10, 0, 0, 0)

        createLocalStorageCalendarStore().saveEvent(
            createCalendarEvent({
                dateTime: when.toISOString(),
                location: "Riverside Park",
                locationLink: "https://maps.example/riverside",
            }),
        )

        renderApp("/calendar")
        await user.click(screen.getByRole("gridcell", { current: "date" }))

        const link = screen.getByRole("link", { name: "Riverside Park" })

        expect(link).toHaveAttribute("href", "https://maps.example/riverside")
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

    it("toggles back from schedule to list view", async () => {
        const user = userEvent.setup()
        const when = new Date()
        when.setHours(10, 0, 0, 0)

        createLocalStorageCalendarStore().saveEvent(
            createCalendarEvent({ dateTime: when.toISOString() }),
        )
        renderApp(`/calendar/day/${localDateKey(when)}`)

        await user.click(screen.getByRole("button", { name: "Show schedule" }))
        expect(screen.getByLabelText("Day schedule")).toBeInTheDocument()

        await user.click(screen.getByRole("button", { name: "Show list" }))

        expect(
            screen.getByRole("button", { name: "Edit" }),
        ).toBeInTheDocument()
        expect(screen.queryByLabelText("Day schedule")).not.toBeInTheDocument()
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

    it("navigates to new event with the day query from Add", async () => {
        const user = userEvent.setup()
        const iso = localDateKey(new Date())
        const when = new Date()
        when.setHours(10, 0, 0, 0)

        createLocalStorageCalendarStore().saveEvent(
            createCalendarEvent({ dateTime: when.toISOString() }),
        )
        renderApp(`/calendar/day/${iso}`)

        await user.click(screen.getByRole("button", { name: "Add event" }))

        expect(
            screen.getByRole("heading", { name: "New event" }),
        ).toBeInTheDocument()
        expect(screen.getByLabelText("Date")).toHaveValue(iso)
    })

    it("lists events without a location line when location is omitted", async () => {
        const user = userEvent.setup()
        const when = new Date()
        when.setHours(11, 0, 0, 0)

        createLocalStorageCalendarStore().saveEvent(
            createCalendarEvent({
                dateTime: when.toISOString(),
                type: "training",
            }),
        )

        renderApp(`/calendar/day/${localDateKey(when)}`)

        expect(screen.getByText("Training")).toBeInTheDocument()
        expect(screen.queryByText("Riverside Park")).not.toBeInTheDocument()

        await user.click(screen.getByRole("button", { name: "Show schedule" }))
        expect(screen.getByLabelText("Day schedule")).toBeInTheDocument()
    })

    it("hides edit actions for events on a past day", async () => {
        const store = createLocalStorageCalendarStore()

        store.saveEvent(
            createCalendarEvent({
                dateTime: new Date(2020, 0, 15, 10).toISOString(),
                location: "Old park",
            }),
        )

        renderApp("/calendar/day/2020-01-15")

        expect(screen.getByText("Walk")).toBeInTheDocument()
        expect(screen.getByText("Old park")).toBeInTheDocument()
        expect(
            screen.queryByRole("button", { name: "Edit" }),
        ).not.toBeInTheDocument()
        expect(
            screen.queryByRole("button", { name: "Delete" }),
        ).not.toBeInTheDocument()
    })

    it("opens edit from schedule mode on a mutable day", async () => {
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
        await user.click(
            screen.getByRole("button", { name: "Walk Riverside Park" }),
        )

        expect(
            screen.getByRole("heading", { name: "Edit event" }),
        ).toBeInTheDocument()
    })

    it("shows read-only schedule blocks on a past day", async () => {
        const user = userEvent.setup()

        createLocalStorageCalendarStore().saveEvent(
            createCalendarEvent({
                dateTime: new Date(2020, 0, 15, 10).toISOString(),
                location: "Old park",
            }),
        )

        renderApp("/calendar/day/2020-01-15")
        await user.click(screen.getByRole("button", { name: "Show schedule" }))

        expect(screen.getByText("Walk")).toBeInTheDocument()
        expect(screen.getByText("Old park")).toBeInTheDocument()
        expect(
            screen.queryByRole("button", { name: /walk/i }),
        ).not.toBeInTheDocument()
    })
})