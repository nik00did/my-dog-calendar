import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router-dom"
import AppRouter from "@src/app/router"
import { AppProviders } from "../helpers/appProviders.tsx"
import {
    createCalendarEvent,
    createDogFriend,
    createMyDog,
    emptySnapshot,
    resolveLocationHref,
} from "@src/domain"
import {
    isDisabledDogFriendSection,
    MOCK_DOG_FRIENDS,
} from "@src/screens/home/constants.ts"
import {
    companionsLabel,
    formatEventClock,
    kindLabelFromType,
    nextEventCard,
    whenLabelFromDate,
} from "@src/screens/home/helpers.ts"
import { createLocalStorageCalendarStore } from "@src/storage"
import { mockMatchMedia } from "../helpers/matchMedia.ts"

function renderHome() {
    mockMatchMedia(false)

    return render(
        <AppProviders>
            <MemoryRouter initialEntries={["/"]}>
                <AppRouter />
            </MemoryRouter>
        </AppProviders>,
    )
}

describe("home event helpers", () => {
    const today = new Date(2026, 11, 27, 12)

    it("builds map links from addresses and keeps absolute URLs", () => {
        expect(resolveLocationHref("https://maps.example/park")).toBe(
            "https://maps.example/park",
        )
        expect(resolveLocationHref("Riverside Park, NYC")).toBe(
            "https://www.google.com/maps/search/?api=1&query=Riverside+Park%2C+NYC",
        )
    })

    it("labels today, tomorrow, and later dates", () => {
        expect(whenLabelFromDate(new Date(2026, 11, 27, 18), today)).toBe(
            "Today",
        )
        expect(whenLabelFromDate(new Date(2026, 11, 28, 9), today)).toBe(
            "Tomorrow",
        )
        expect(whenLabelFromDate(new Date(2026, 11, 31, 9), today)).toBe(
            "Dec 31",
        )
    })

    it("maps a stored event onto the home card", () => {
        const when = new Date(2026, 11, 27, 10, 30)
        const walk = createCalendarEvent({
            dateTime: when.toISOString(),
            location: "Riverside Park",
        })
        const training = createCalendarEvent({
            dateTime: new Date(2026, 11, 28, 9).toISOString(),
            type: "training",
        })

        expect(formatEventClock(when)).toBe("10:30 AM")
        expect(kindLabelFromType("walk")).toBe("Next walk")
        expect(kindLabelFromType("training")).toBe("Next training")
        const snapshot = emptySnapshot()

        expect(companionsLabel(walk, snapshot)).toBe("No dogs selected")

        const nala = createMyDog({ name: "Nala" })
        const withDogs = {
            ...snapshot,
            myDogs: [nala],
            events: [
                createCalendarEvent({
                    dateTime: walk.dateTime,
                    myDogIds: [nala.id],
                }),
            ],
        }

        expect(
            companionsLabel(withDogs.events[0]!, withDogs),
        ).toBe("Nala")

        const mochi = createDogFriend({ name: "Mochi" })
        const withFriend = {
            ...emptySnapshot(),
            dogFriends: [mochi],
            events: [
                createCalendarEvent({
                    dateTime: walk.dateTime,
                    dogFriendIds: [mochi.id],
                }),
            ],
        }

        expect(
            companionsLabel(withFriend.events[0]!, withFriend),
        ).toBe("Mochi")
        expect(nextEventCard(walk, snapshot, today)).toEqual({
            whenLabel: "Today",
            time: "10:30 AM",
            kindLabel: "Next walk",
            location: { label: "Riverside Park" },
            companions: "No dogs selected",
        })

        const walkWithLink = createCalendarEvent({
            dateTime: walk.dateTime,
            location: "Riverside Park",
            locationLink: "123 Main St",
        })

        expect(nextEventCard(walkWithLink, snapshot, today).location).toEqual({
            label: "Riverside Park",
            href: resolveLocationHref("123 Main St"),
        })
        expect(nextEventCard(training, snapshot, today)).toMatchObject({
            whenLabel: "Tomorrow",
            kindLabel: "Next training",
            location: undefined,
            companions: "No dogs selected",
        })
    })
})

describe("HomeScreen", () => {
    beforeEach(() => {
        localStorage.clear()
    })

    it("shows an empty next-event card when nothing is upcoming", async () => {
        const past = new Date()
        past.setHours(past.getHours() - 1)

        await createLocalStorageCalendarStore().saveEvent(
            createCalendarEvent({ dateTime: past.toISOString() }),
        )
        renderHome()

        expect(screen.getByRole("heading", { name: "Home" })).toBeInTheDocument()
        expect(
            await screen.findByText("No upcoming events"),
        ).toBeInTheDocument()
        expect(
            screen.queryByRole("button", { name: "Edit event" }),
        ).not.toBeInTheDocument()

        if (isDisabledDogFriendSection) {
            expect(
                screen.queryByRole("heading", { name: "Dog friends" }),
            ).not.toBeInTheDocument()
        }
    })

    const itDogFriends = isDisabledDogFriendSection ? it.skip : it

    itDogFriends("shows the dog friends carousel", async () => {
        const user = userEvent.setup()

        renderHome()

        expect(
            screen.getByRole("heading", { name: "Dog friends" }),
        ).toBeInTheDocument()

        for (const friend of MOCK_DOG_FRIENDS) {
            expect(
                screen.getByRole("img", { name: friend.name }),
            ).toBeInTheDocument()
        }

        await user.click(screen.getByRole("button", { name: "See all" }))
    })

    it("shows the soonest upcoming event from the store", async () => {
        const user = userEvent.setup()
        const store = createLocalStorageCalendarStore()
        const later = new Date()
        later.setDate(later.getDate() + 2)
        later.setHours(15, 0, 0, 0)
        const sooner = new Date()
        sooner.setHours(sooner.getHours() + 1, 0, 0, 0)
        const saved = createCalendarEvent({
            dateTime: sooner.toISOString(),
            location: "Riverside Park",
        })

        await store.saveEvent(
            createCalendarEvent({
                dateTime: later.toISOString(),
                type: "training",
            }),
        )
        await store.saveEvent(saved)
        const card = nextEventCard(saved, await store.load())
        renderHome()

        expect(
            await screen.findByRole("region", { name: card.kindLabel }),
        ).toBeInTheDocument()
        expect(screen.getByText(card.whenLabel)).toBeInTheDocument()
        expect(screen.getByText(card.time)).toBeInTheDocument()
        expect(screen.getByText(card.location!.label)).toBeInTheDocument()
        expect(
            screen.queryByRole("button", { name: "Copy link" }),
        ).not.toBeInTheDocument()
        expect(screen.getByText("No dogs selected")).toBeInTheDocument()
        expect(screen.queryByText("Next training")).not.toBeInTheDocument()

        await user.click(screen.getByRole("button", { name: "Edit event" }))

        expect(
            screen.getByRole("heading", { name: "Edit event" }),
        ).toBeInTheDocument()
        await waitFor(() => {
            expect(screen.getByLabelText("Location")).toBeInTheDocument()
        })
    })

    it("renders the location name as an external link when a link is saved", async () => {
        const soon = new Date()
        soon.setHours(soon.getHours() + 1, 0, 0, 0)

        await createLocalStorageCalendarStore().saveEvent(
            createCalendarEvent({
                dateTime: soon.toISOString(),
                location: "Riverside Park",
                locationLink: "https://maps.example/riverside",
            }),
        )
        renderHome()

        const link = await screen.findByRole("link", { name: "Riverside Park" })

        expect(link).toHaveAttribute("href", "https://maps.example/riverside")
        expect(link).toHaveAttribute("target", "_blank")
        expect(link).toHaveAttribute("rel", "noopener noreferrer")
        expect(
            screen.getByRole("button", { name: "Copy link" }),
        ).toBeInTheDocument()
    })

    it("omits location when the next event has none", async () => {
        const soon = new Date()
        soon.setHours(soon.getHours() + 1, 0, 0, 0)

        await createLocalStorageCalendarStore().saveEvent(
            createCalendarEvent({
                dateTime: soon.toISOString(),
                type: "training",
            }),
        )
        renderHome()

        expect(
            await screen.findByRole("region", { name: "Next training" }),
        ).toBeInTheDocument()
        expect(screen.queryByText("Riverside Park")).not.toBeInTheDocument()
        expect(screen.getByText("No dogs selected")).toBeInTheDocument()
    })
})
