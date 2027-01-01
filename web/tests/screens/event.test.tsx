import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router-dom"
import AppRouter from "@src/app/router"
import { AppProviders } from "../helpers/appProviders.tsx"
import {
    createCalendarEvent,
    createSavedLocation,
} from "@src/domain"
import { DEFAULT_EVENT_TIME } from "@src/screens/event/constants.ts"
import {
    clockFromDurationMinutes,
    clockTimeFromDate,
    eventDateTime,
    formValuesFromEvent,
    isIsoDateKey,
    locationSelectOptions,
    optionalDurationMinutesFromClock,
    optionalText,
    parseClockTime,
    resolveEventDate,
} from "@src/screens/event/helpers.ts"
import { localDateKey } from "@src/shared/utils"
import { emptySnapshot } from "@src/domain"
import { createLocalStorageCalendarStore } from "@src/storage"
import type { CalendarStore } from "@src/storage"
import { mockMatchMedia } from "../helpers/matchMedia.ts"

function renderApp(path: string, store?: CalendarStore) {
    mockMatchMedia(false)

    return render(
        <AppProviders store={store}>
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

async function settleEventForm() {
    await waitFor(() => {
        expect(
            screen.getByLabelText("Location").closest("[aria-busy]"),
        ).toHaveAttribute("aria-busy", "false")
    })
}

async function renderEventForm(path: string, store?: CalendarStore) {
    const view = renderApp(path, store)

    await settleEventForm()

    return view
}

describe("event date helpers", () => {
    const today = new Date(2026, 4, 6)

    it("accepts padded ISO calendar keys", () => {
        expect(isIsoDateKey("2026-05-06")).toBe(true)
        expect(isIsoDateKey("2026-5-6")).toBe(false)
        expect(isIsoDateKey("nope")).toBe(false)
    })

    it("uses the query date when valid and falls back to today", () => {
        expect(resolveEventDate("2026-12-25", today)).toBe("2026-12-25")
        expect(resolveEventDate("nope", today)).toBe("2026-05-06")
        expect(resolveEventDate(null, today)).toBe("2026-05-06")
        expect(resolveEventDate("", today)).toBe("2026-05-06")
    })

    it("parses clock times and combines them with a local date", () => {
        expect(parseClockTime("10:30")).toEqual([10, 30])
        expect(parseClockTime("9:05")).toEqual([9, 5])
        expect(parseClockTime("nope")).toBeUndefined()
        expect(parseClockTime("25:00")).toBeUndefined()
        expect(parseClockTime("10:60")).toBeUndefined()

        expect(eventDateTime("2026-05-06", "10:30")).toBe(
            new Date(2026, 4, 6, 10, 30).toISOString(),
        )
        expect(eventDateTime("2026-05-06", "bad")).toBe(
            new Date(2026, 4, 6, 10, 0).toISOString(),
        )
        expect(eventDateTime("nope", "08:15")).toBe(
            eventDateTime(localDateKey(new Date()), "08:15"),
        )
    })

    it("treats blank text as omitted", () => {
        expect(optionalText("  Park  ")).toBe("Park")
        expect(optionalText("   ")).toBeUndefined()
        expect(optionalText("")).toBeUndefined()
    })

    it("converts duration clocks to minutes and back", () => {
        expect(optionalDurationMinutesFromClock("01:30")).toBe(90)
        expect(optionalDurationMinutesFromClock("00:30")).toBe(30)
        expect(optionalDurationMinutesFromClock("")).toBeUndefined()
        expect(optionalDurationMinutesFromClock("00:00")).toBeUndefined()
        expect(optionalDurationMinutesFromClock("nope")).toBeUndefined()
        expect(clockFromDurationMinutes(90)).toBe("01:30")
        expect(clockFromDurationMinutes(undefined)).toBe("")
    })

    it("maps a stored event onto form fields", () => {
        const when = new Date(2026, 4, 6, 9, 5)
        const withCopy = createCalendarEvent({
            dateTime: when.toISOString(),
            type: "training",
            durationMinutes: 90,
            travelMinutes: 30,
            location: "Lake",
            locationLink: "https://maps.example/park",
            notes: "Ball",
        })
        const bare = createCalendarEvent({
            dateTime: new Date(2026, 0, 2, 15, 0).toISOString(),
        })

        expect(clockTimeFromDate(when)).toBe("09:05")
        expect(formValuesFromEvent(withCopy)).toEqual({
            type: "training",
            date: "2026-05-06",
            time: "09:05",
            duration: "01:30",
            travel: "00:30",
            location: "Lake",
            locationLink: "https://maps.example/park",
            locationId: "",
            notes: "Ball",
        })
        expect(formValuesFromEvent(bare)).toMatchObject({
            type: "walk",
            date: "2026-01-02",
            time: "15:00",
            duration: "01:00",
            travel: "00:00",
            location: "",
            locationLink: "",
            locationId: "",
            notes: "",
        })
    })

    it("builds location select options with a none row", () => {
        const park = createSavedLocation({ name: "Park" })

        expect(locationSelectOptions([])).toEqual([
            { value: "", label: "None" },
        ])
        expect(locationSelectOptions([park])).toEqual([
            { value: "", label: "None" },
            { value: park.id, label: "Park" },
        ])
    })
})

describe("EventFormScreen", () => {
    beforeEach(() => {
        localStorage.clear()
    })

    it("opens from the calendar plus button with today's date", async () => {
        const user = userEvent.setup()
        const today = localDateKey(new Date())

        renderApp("/calendar")
        await settleCalendarScreen()

        await user.click(screen.getByRole("button", { name: "Add event" }))
        await settleEventForm()

        expect(
            screen.getByRole("heading", { name: "New event" }),
        ).toBeInTheDocument()
        expect(screen.getByRole("radio", { name: "Walk" })).toHaveAttribute(
            "aria-checked",
            "true",
        )
        expect(screen.getByLabelText("Date")).toHaveValue(today)
        expect(screen.getByLabelText("Time")).toHaveValue(DEFAULT_EVENT_TIME)
        expect(screen.getByLabelText("Duration")).toHaveValue("01:00")
        expect(screen.getByLabelText("Travel time")).toHaveValue("00:00")
        expect(screen.getByLabelText("Friends")).toHaveValue("")
        expect(screen.getByLabelText("Location")).toHaveValue("")
        expect(
            screen.queryByLabelText("Location name"),
        ).not.toBeInTheDocument()
        expect(
            screen.queryByRole("button", { name: "Delete" }),
        ).not.toBeInTheDocument()
    })

    it("opens day preview from a calendar day and returns with Back", async () => {
        const user = userEvent.setup()

        renderApp("/calendar")
        await settleCalendarScreen()

        await user.click(screen.getByRole("gridcell", { current: "date" }))

        expect(
            await screen.findByText("No events this day"),
        ).toBeInTheDocument()

        await user.click(screen.getByRole("button", { name: "Back" }))
        await settleCalendarScreen()
        expect(
            screen.getByRole("heading", { name: "Calendar" }),
        ).toBeInTheDocument()
    })

    it("prefills a valid date query and ignores an invalid one", async () => {
        await renderEventForm("/calendar/new?date=2026-05-06")
        expect(screen.getByLabelText("Date")).toHaveValue("2026-05-06")
    })

    it("falls back to today when the date query is invalid", async () => {
        await renderEventForm("/calendar/new?date=nope")
        expect(screen.getByLabelText("Date")).toHaveValue(
            localDateKey(new Date()),
        )
    })

    it("saves a walk to localStorage and shows occupancy on the calendar", async () => {
        const user = userEvent.setup()

        await renderEventForm("/calendar/new")

        await user.selectOptions(screen.getByLabelText("Friends"), "bella")
        await user.click(screen.getByRole("button", { name: "Add new location" }))
        await user.type(screen.getByLabelText("Location name"), "Riverside Park")
        await user.click(screen.getByRole("button", { name: "Add location" }))
        await waitFor(() => {
            expect(
                screen.queryByLabelText("Location name"),
            ).not.toBeInTheDocument()
        })
        await user.type(screen.getByLabelText("Notes"), "Bring water")
        await user.click(screen.getByRole("button", { name: "Save" }))

        await waitFor(() => {
            expect(
                screen.getByRole("heading", { name: "Calendar" }),
            ).toBeInTheDocument()
        })
        await waitFor(() => {
            expect(
                screen
                    .getByRole("gridcell", { current: "date" })
                    .querySelector("[data-kind=walk]"),
            ).toBeTruthy()
        })

        const snapshot = await createLocalStorageCalendarStore().load()
        const saved = snapshot.events[0]
        const park = snapshot.locations[0]

        expect(park?.name).toBe("Riverside Park")
        expect(saved).toMatchObject({
            type: "walk",
            status: "planned",
            location: "Riverside Park",
            locationId: park?.id,
            notes: "Bring water",
            myDogIds: [],
            dogFriendIds: [],
        })
    })

    it("saves a training event without optional copy", async () => {
        const user = userEvent.setup()

        await renderEventForm("/calendar/new")

        await user.click(screen.getByRole("radio", { name: "Training" }))
        await user.click(screen.getByRole("button", { name: "Save" }))

        await waitFor(() => {
            expect(
                screen
                    .getByRole("gridcell", { current: "date" })
                    .querySelector("[data-kind=training]"),
            ).toBeTruthy()
        })

        const saved = (await createLocalStorageCalendarStore().load()).events[0]

        expect(saved.type).toBe("training")
        expect(saved.durationMinutes).toBe(60)
        expect(saved.travelMinutes).toBeUndefined()
        expect(saved.location).toBeUndefined()
        expect(saved.notes).toBeUndefined()
    })

    it("saves duration and travel minutes from the duration fields", async () => {
        const user = userEvent.setup()

        await renderEventForm("/calendar/new")

        fireEvent.change(screen.getByLabelText("Duration"), {
            target: { value: "01:30" },
        })
        fireEvent.change(screen.getByLabelText("Travel time"), {
            target: { value: "00:30" },
        })
        await user.click(screen.getByRole("button", { name: "Save" }))

        const saved = (await createLocalStorageCalendarStore().load()).events[0]

        expect(saved.durationMinutes).toBe(90)
        expect(saved.travelMinutes).toBe(30)
    })

    it("opens edit from day preview and upserts the same event", async () => {
        const user = userEvent.setup()
        const store = createLocalStorageCalendarStore()
        const when = new Date()
        when.setHours(10, 0, 0, 0)
        const saved = createCalendarEvent({
            dateTime: when.toISOString(),
            durationMinutes: 60,
            travelMinutes: 15,
            location: "Riverside Park",
            notes: "Bring water",
        })

        await store.saveEvent(saved)
        renderApp("/calendar")
        await settleCalendarScreen()

        await user.click(screen.getByRole("gridcell", { current: "date" }))
        await user.click(await screen.findByRole("button", { name: "Edit" }))
        await settleEventForm()

        expect(
            screen.getByRole("heading", { name: "Edit event" }),
        ).toBeInTheDocument()
        await waitFor(() => {
            expect(screen.getByLabelText("Travel time")).toHaveValue("00:15")
        })
        expect(screen.getByLabelText("Date")).toHaveValue(localDateKey(when))
        expect(screen.getByLabelText("Time")).toHaveValue("10:00")
        expect(screen.getByLabelText("Duration")).toHaveValue("01:00")
        expect(screen.getByLabelText("Location")).toHaveValue("")
        expect(screen.getByLabelText("Notes")).toHaveValue("Bring water")
        expect(screen.getByRole("radio", { name: "Walk" })).toHaveAttribute(
            "aria-checked",
            "true",
        )

        await user.click(screen.getByRole("button", { name: "Add new location" }))
        await user.type(screen.getByLabelText("Location name"), "Lake Path")
        await user.click(screen.getByRole("button", { name: "Add location" }))
        await waitFor(() => {
            expect(
                screen.queryByLabelText("Location name"),
            ).not.toBeInTheDocument()
        })
        await user.click(screen.getByRole("radio", { name: "Training" }))
        await user.click(screen.getByRole("button", { name: "Save" }))

        const updated = (await createLocalStorageCalendarStore().load()).events

        expect(updated).toHaveLength(1)
        expect(updated[0]).toMatchObject({
            id: saved.id,
            type: "training",
            location: "Lake Path",
            notes: "Bring water",
            createdAt: saved.createdAt,
        })
        await waitFor(() => {
            expect(
                screen
                    .getByRole("gridcell", { current: "date" })
                    .querySelector("[data-kind=training]"),
            ).toBeTruthy()
        })
    })

    it("lists every event on day preview when a day has more than one", async () => {
        const user = userEvent.setup()
        const store = createLocalStorageCalendarStore()
        const later = new Date()
        later.setHours(15, 0, 0, 0)
        const earlier = new Date()
        earlier.setHours(8, 30, 0, 0)

        await store.saveEvent(
            createCalendarEvent({
                dateTime: later.toISOString(),
                location: "Later park",
            }),
        )
        await store.saveEvent(
            createCalendarEvent({
                dateTime: earlier.toISOString(),
                type: "training",
                location: "Morning trail",
                notes: "Recall",
            }),
        )
        renderApp("/calendar")
        await settleCalendarScreen()

        await user.click(screen.getByRole("gridcell", { current: "date" }))

        expect(await screen.findByText("2 events")).toBeInTheDocument()
        expect(screen.getByText("Training")).toBeInTheDocument()
        expect(screen.getByText("Morning trail")).toBeInTheDocument()
        expect(screen.getByText(/Later park/)).toBeInTheDocument()

        await user.click(screen.getByRole("button", { name: "Show schedule" }))
        expect(screen.getByText("Recall")).toBeInTheDocument()
    })

    it("keeps plus as create even when today already has an event", async () => {
        const user = userEvent.setup()
        const store = createLocalStorageCalendarStore()
        const when = new Date()
        when.setHours(10, 0, 0, 0)

        await store.saveEvent(createCalendarEvent({ dateTime: when.toISOString() }))
        renderApp("/calendar")
        await settleCalendarScreen()

        await user.click(screen.getByRole("button", { name: "Add event" }))
        await settleEventForm()

        expect(
            screen.getByRole("heading", { name: "New event" }),
        ).toBeInTheDocument()
        expect(
            screen.queryByRole("button", { name: "Delete" }),
        ).not.toBeInTheDocument()
    })

    it("deletes the event from edit and returns to the calendar", async () => {
        const user = userEvent.setup()
        const store = createLocalStorageCalendarStore()
        const when = new Date()
        when.setHours(10, 0, 0, 0)
        const saved = createCalendarEvent({ dateTime: when.toISOString() })

        await store.saveEvent(saved)
        await renderEventForm(`/calendar/${saved.id}/edit`)
        expect(
            await screen.findByRole("button", { name: "Delete" }),
        ).toBeInTheDocument()

        await user.click(screen.getByRole("button", { name: "Delete" }))

        await waitFor(() => {
            expect(
                screen.getByRole("heading", { name: "Calendar" }),
            ).toBeInTheDocument()
        })
        expect((await createLocalStorageCalendarStore().load()).events).toEqual(
            [],
        )
        await waitFor(() => {
            expect(
                screen
                    .getByRole("gridcell", { current: "date" })
                    .querySelector("[data-kind=walk]"),
            ).toBeNull()
        })
    })

    it("ignores a late load after the edit screen unmounts", async () => {
        let resolveLoad: (value: ReturnType<typeof emptySnapshot>) => void = () =>
            undefined
        const loadPromise = new Promise<ReturnType<typeof emptySnapshot>>(
            (resolve) => {
                resolveLoad = resolve
            },
        )
        const base = createLocalStorageCalendarStore()
        const store: CalendarStore = {
            ...base,
            load: () => loadPromise,
        }

        const { unmount } = renderApp("/calendar/pending/edit", store)

        expect(
            await screen.findByRole("status", { name: "Loading event…" }),
        ).toBeInTheDocument()

        unmount()
        resolveLoad(emptySnapshot())
    })

    it("ignores a late catalog load after the form unmounts", async () => {
        let resolveLoad: (value: ReturnType<typeof emptySnapshot>) => void = () =>
            undefined
        const loadPromise = new Promise<ReturnType<typeof emptySnapshot>>(
            (resolve) => {
                resolveLoad = resolve
            },
        )
        const base = createLocalStorageCalendarStore()
        const store: CalendarStore = {
            ...base,
            load: () => loadPromise,
        }

        const { unmount } = renderApp("/calendar/new", store)

        expect(await screen.findByLabelText("Location")).toBeInTheDocument()
        expect(
            screen.getByLabelText("Location").closest("[aria-busy]"),
        ).toHaveAttribute("aria-busy", "true")
        unmount()
        resolveLoad(emptySnapshot())
    })

    it("returns to the calendar when the event id is missing", async () => {
        renderApp("/calendar/missing-id/edit")

        await waitFor(() => {
            expect(
                screen.getByRole("heading", { name: "Calendar" }),
            ).toBeInTheDocument()
        })
        await settleCalendarScreen()
    })

    it("returns to the calendar from the form back button", async () => {
        const user = userEvent.setup()

        await renderEventForm("/calendar/new")

        await user.click(screen.getByRole("button", { name: "Back" }))

        expect(
            screen.getByRole("heading", { name: "Calendar" }),
        ).toBeInTheDocument()
        await settleCalendarScreen()
    })

    it("persists an optional location link when saving", async () => {
        const user = userEvent.setup()

        await renderEventForm("/calendar/new")

        await user.click(screen.getByRole("button", { name: "Add new location" }))
        await user.type(screen.getByLabelText("Location name"), "Park")
        await user.type(
            screen.getByLabelText("Location link"),
            "https://maps.example/park",
        )
        await user.click(screen.getByRole("button", { name: "Add location" }))
        await waitFor(() => {
            expect(
                screen.queryByLabelText("Location name"),
            ).not.toBeInTheDocument()
        })
        await user.click(screen.getByRole("button", { name: "Save" }))

        const snapshot = await createLocalStorageCalendarStore().load()
        const saved = snapshot.events[0]

        expect(saved.location).toBe("Park")
        expect(saved.locationLink).toBe("https://maps.example/park")
        expect(saved.locationId).toBe(snapshot.locations[0]?.id)
        expect(snapshot.locations[0]?.link).toBe("https://maps.example/park")
    })

    it("keeps the location dropdown visible while adding a place", async () => {
        const user = userEvent.setup()

        await renderEventForm("/calendar/new")

        await user.click(screen.getByRole("button", { name: "Add new location" }))

        expect(screen.getByLabelText("Location")).toBeInTheDocument()
        expect(screen.getByLabelText("Location name")).toBeInTheDocument()
        expect(screen.getByLabelText("Location link")).toBeInTheDocument()
        expect(
            screen.getByRole("button", { name: "Add location" }),
        ).toBeDisabled()
        expect(
            screen.getByRole("button", { name: "Cancel new location" }),
        ).toBeInTheDocument()

        await user.click(
            screen.getByRole("button", { name: "Cancel new location" }),
        )

        expect(
            screen.queryByLabelText("Location name"),
        ).not.toBeInTheDocument()
        expect(screen.getByLabelText("Location")).toBeInTheDocument()
        expect(
            screen.getByRole("button", { name: "Add new location" }),
        ).toBeInTheDocument()
    })

    it("selects a saved location on the event and can clear it", async () => {
        const user = userEvent.setup()
        const store = createLocalStorageCalendarStore()
        const park = createSavedLocation({
            name: "Park",
            link: "https://maps.example/park",
        })

        await store.saveLocation(park)
        await renderEventForm("/calendar/new", store)
        await user.selectOptions(screen.getByLabelText("Location"), park.id)

        expect(screen.getByLabelText("Location")).toHaveValue(park.id)

        await user.selectOptions(screen.getByLabelText("Location"), "")
        await user.click(screen.getByRole("button", { name: "Save" }))

        const saved = (await store.load()).events[0]

        expect(saved.location).toBeUndefined()
        expect(saved.locationLink).toBeUndefined()
        expect(saved.locationId).toBeUndefined()
    })

    it("prefills the location dropdown from a saved locationId", async () => {
        const store = createLocalStorageCalendarStore()
        const park = createSavedLocation({ name: "Park" })
        const when = new Date()
        when.setHours(10, 0, 0, 0)
        const saved = createCalendarEvent({
            dateTime: when.toISOString(),
            location: "Park",
            locationId: park.id,
        })

        await store.saveLocation(park)
        await store.saveEvent(saved)
        await renderEventForm(`/calendar/${saved.id}/edit`, store)

        expect(
            screen.getByRole("heading", { name: "Edit event" }),
        ).toBeInTheDocument()
        expect(screen.getByLabelText("Location")).toHaveValue(park.id)
    })

    it("clears a locationId that is no longer in the catalog", async () => {
        const store = createLocalStorageCalendarStore()
        const when = new Date()
        when.setHours(10, 0, 0, 0)
        const saved = createCalendarEvent({
            dateTime: when.toISOString(),
            location: "Old park",
            locationId: "deleted-park",
        })

        await store.saveEvent(saved)
        await renderEventForm(`/calendar/${saved.id}/edit`, store)

        expect(
            screen.getByRole("heading", { name: "Edit event" }),
        ).toBeInTheDocument()
        expect(screen.getByLabelText("Location")).toHaveValue("")
    })

    it("shows a spinner while the new location is saving", async () => {
        const user = userEvent.setup()
        const base = createLocalStorageCalendarStore()
        let release: () => void = () => undefined
        const gate = new Promise<void>((resolve) => {
            release = resolve
        })
        const store: CalendarStore = {
            ...base,
            async saveLocation(location) {
                await gate

                return base.saveLocation(location)
            },
        }

        await renderEventForm("/calendar/new", store)
        await user.click(screen.getByRole("button", { name: "Add new location" }))
        await user.type(screen.getByLabelText("Location name"), "Park")
        await user.click(screen.getByRole("button", { name: "Add location" }))

        expect(
            screen.getByRole("status", { name: "Saving location…" }),
        ).toBeInTheDocument()
        expect(screen.getByLabelText("Location")).toBeInTheDocument()
        expect(
            screen.queryByLabelText("Location name"),
        ).not.toBeInTheDocument()

        release()

        await waitFor(() => {
            expect(
                screen.queryByRole("status", { name: "Saving location…" }),
            ).not.toBeInTheDocument()
        })
        expect(screen.getByLabelText("Location")).not.toHaveValue("")
    })
})
