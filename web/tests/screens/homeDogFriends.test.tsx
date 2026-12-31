import { jest } from "@jest/globals"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router-dom"
import { AppProviders } from "../helpers/appProviders.tsx"
import { mockMatchMedia } from "../helpers/matchMedia.ts"

jest.unstable_mockModule("@src/screens/home/constants.ts", () => ({
    MOCK_DOG_FRIENDS: [
        { id: "bella", name: "Bella", color: "#5B8DEF" },
        { id: "rex", name: "Rex", color: "#34C759" },
    ],
    isDisabledDogFriendSection: false,
}))

const AppRouter = (await import("@src/app/router")).default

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

describe("HomeScreen dog friends", () => {
    it("shows the carousel when the section is enabled", async () => {
        const user = userEvent.setup()

        renderHome()

        expect(
            await screen.findByRole("heading", { name: "Dog friends" }),
        ).toBeInTheDocument()

        for (const friend of [
            { name: "Bella" },
            { name: "Rex" },
        ]) {
            expect(
                screen.getByRole("img", { name: friend.name }),
            ).toBeInTheDocument()
        }

        await user.click(screen.getByRole("button", { name: "See all" }))
    })
})