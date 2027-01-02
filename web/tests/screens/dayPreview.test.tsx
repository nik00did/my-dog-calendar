import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router-dom"
import AppRouter from "@src/app/router"
import { AppProviders } from "../helpers/appProviders.tsx"
import { createCalendarEvent } from "@src/domain"
import {
    eventsOnDay,
    formatDayTitle,
} from "@src/screens/dayPreview/helpers.ts"
import { localDateKey } from "@src/shared/utils"
import { createLocalStorageCalendarStore } from "@src/storage"
import { mockMatchMedia } from "../helpers/matchMedia.ts"

function renderApp(path: string) {
    mockMatchMedia(false)

    return render(
        <AppProviders>
            <MemoryRouter initialEntries={[path]}>
                <AppRouter />
            </MemoryRouter>
        </AppProviders>,
    )
}

async function settleCalendarScreen() {
    await waitFor(() => {
        expect(
            screen.getByRole("gridcell", { current: "date" }),
        ).toBeInTheDocument()
    })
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
        await createLocalStorageCalendarStore().saveEvent(
            createCalendarEvent({
                dateTime: when.toISOString(),
                location: "Riverside Park",
            }),
        )

        renderApp("/calendar")
        await settleCalendarScreen()
        await user.click(screen.getByRole("gridcell", { current: "date" }))

        expect(
            screen.getByRole("heading", { name: formatDayTitle(today) }),
        ).toBeInTheDocument()
        expect(await screen.findByText("1 event")).toBeInTheDocument()
        expect(screen.getByText("Walk")).toBeInTheDocument()
        expect(screen.getByText("Riverside Park")).toBeInTheDocument()
        expect(
            screen.queryByRole("button", { name: "Copy link" }),
        ).not.toBeInTheDocument()
        expect(
            screen.getByRole("button", { name: "Show schedule" }),
        ).toBeInTheDocument()
    })

    it("renders the location as a link when locationLink is set", async () => {
        const user = userEvent.setup()
        const when = new Date()
        when.setHours(10, 0, 0, 0)

        await createLocalStorageCalendarStore().saveEvent(
            createCalendarEvent({
                dateTime: when.toISOString(),
                location: "Riverside Park",
                locationLink: "https://maps.example/riverside",
            }),
        )

        renderApp("/calendar")
        await settleCalendarScreen()
        await user.click(screen.getByRole("gridcell", { current: "date" }))

        const link = await screen.findByRole("link", { name: "Riverside Park" })

        expect(link).toHaveAttribute("href", "https://maps.example/riverside")
        expect(
            screen.getByRole("button", { name: "Copy link" }),
        ).toBeInTheDocument()
    })

    it("switches to schedule mode with the full hour grid", async () => {
        const user = userEvent.setup()
        const when = new Date()
        when.setHours(10, 0, 0, 0)
        await createLocalStorageCalendarStore().saveEvent(
            createCalendarEvent({
                dateTime: when.toISOString(),
                location: "Riverside Park",
            }),
        )

        renderApp(`/calendar/day/${localDateKey(when)}`)
        await screen.findByText("Walk")
        await user.click(screen.getByRole("button", { name: "Show schedule" }))

        expect(screen.getByLabelText("Day schedule")).toBeInTheDocument()
        expect(screen.getByText("00:00")).toBeInTheDocument()
        expect(screen.getByText("23:00")).toBeInTheDocument()
    })

    it("toggles back from schedule to list view", async () => {
        const user = userEvent.setup()
        const when = new Date()
        when.setHours(10, 0, 0, 0)

        await createLocalStorageCalendarStore().saveEvent(
            createCalendarEvent({ dateTime: when.toISOString() }),
        )
        renderApp(`/calendar/day/${localDateKey(when)}`)
        await screen.findByRole("button", { name: "Edit" })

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

        await createLocalStorageCalendarStore().saveEvent(
            createCalendarEvent({
                dateTime: when.toISOString(),
                location: "Lake",
            }),
        )

        renderApp(`/calendar/day/${localDateKey(when)}`)

        expect(await screen.findByText("1 event")).toBeInTheDocument()
        expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument()

        await user.click(screen.getByRole("button", { name: "Delete" }))

        expect(await screen.findByText("No events this day")).toBeInTheDocument()
        expect((await createLocalStorageCalendarStore().load()).events).toEqual(
            [],
        )
    })

    it("shows add actions on a past day", async () => {
        const past = "2020-01-15"

        renderApp(`/calendar/day/${past}`)

        expect(
            await screen.findByText("No events this day"),
        ).toBeInTheDocument()
        expect(screen.getAllByRole("button", { name: "Add event" }).length).toBeGreaterThan(0)
    })

    it("redirects invalid day params to the calendar", async () => {
        renderApp("/calendar/day/not-a-date")

        await waitFor(() => {
            expect(
                screen.getByRole("heading", { name: "Calendar" }),
            ).toBeInTheDocument()
        })
        await screen.findByRole("gridcell", { current: "date" })
    })

    it("navigates to new event with the day query from Add", async () => {
        const user = userEvent.setup()
        const iso = localDateKey(new Date())
        const when = new Date()
        when.setHours(10, 0, 0, 0)

        await createLocalStorageCalendarStore().saveEvent(
            createCalendarEvent({ dateTime: when.toISOString() }),
        )
        renderApp(`/calendar/day/${iso}`)

        await screen.findByText("1 event")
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

        await createLocalStorageCalendarStore().saveEvent(
            createCalendarEvent({
                dateTime: when.toISOString(),
                type: "training",
            }),
        )

        renderApp(`/calendar/day/${localDateKey(when)}`)

        expect(await screen.findByText("Training")).toBeInTheDocument()
        expect(screen.queryByText("Riverside Park")).not.toBeInTheDocument()

        await user.click(screen.getByRole("button", { name: "Show schedule" }))
        expect(screen.getByLabelText("Day schedule")).toBeInTheDocument()
    })

    it("shows edit actions for events on a past day", async () => {
        const store = createLocalStorageCalendarStore()

        await store.saveEvent(
            createCalendarEvent({
                dateTime: new Date(2020, 0, 15, 10).toISOString(),
                location: "Old park",
            }),
        )

        renderApp("/calendar/day/2020-01-15")

        expect(await screen.findByText("Walk")).toBeInTheDocument()
        expect(screen.getByText("Old park")).toBeInTheDocument()
        expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument()
        expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument()
    })

    it("opens edit from schedule mode on a mutable day", async () => {
        const user = userEvent.setup()
        const when = new Date()
        when.setHours(10, 0, 0, 0)

        await createLocalStorageCalendarStore().saveEvent(
            createCalendarEvent({
                dateTime: when.toISOString(),
                location: "Riverside Park",
            }),
        )

        renderApp(`/calendar/day/${localDateKey(when)}`)
        await screen.findByText("Walk")
        await user.click(screen.getByRole("button", { name: "Show schedule" }))
        await user.click(
            screen.getByRole("button", { name: "Walk 1 hr Riverside Park" }),
        )

        expect(
            screen.getByRole("heading", { name: "Edit event" }),
        ).toBeInTheDocument()
    })

    it("opens edit from schedule mode on a past day", async () => {
        const user = userEvent.setup()

        await createLocalStorageCalendarStore().saveEvent(
            createCalendarEvent({
                dateTime: new Date(2020, 0, 15, 10).toISOString(),
                location: "Old park",
            }),
        )

        renderApp("/calendar/day/2020-01-15")
        await screen.findByText("Walk")
        await user.click(screen.getByRole("button", { name: "Show schedule" }))
        await user.click(
            screen.getByRole("button", { name: "Walk 1 hr Old park" }),
        )

        expect(
            screen.getByRole("heading", { name: "Edit event" }),
        ).toBeInTheDocument()
    })
})