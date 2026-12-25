import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import HomeScreen from "@src/screens/home"
import { MOCK_DOG_FRIENDS, MOCK_NEXT_WALK } from "@src/screens/home/constants.ts"

describe("HomeScreen", () => {
    it("shows the next walk card and friend carousel from mocks", async () => {
        const user = userEvent.setup()

        render(<HomeScreen />)

        expect(screen.getByRole("heading", { name: "Home" })).toBeInTheDocument()
        expect(screen.getByText(MOCK_NEXT_WALK.whenLabel)).toBeInTheDocument()
        expect(screen.getByText(MOCK_NEXT_WALK.time)).toBeInTheDocument()
        expect(
            screen.getByRole("region", { name: MOCK_NEXT_WALK.kindLabel }),
        ).toBeInTheDocument()
        expect(screen.getByText(MOCK_NEXT_WALK.location)).toBeInTheDocument()
        expect(screen.getByText(MOCK_NEXT_WALK.companions)).toBeInTheDocument()

        expect(
            screen.getByRole("heading", { name: "Dog friends" }),
        ).toBeInTheDocument()
        expect(
            screen.getByRole("region", { name: "Dog friends" }),
        ).toBeInTheDocument()

        for (const friend of MOCK_DOG_FRIENDS) {
            expect(
                screen.getByRole("img", { name: friend.name }),
            ).toBeInTheDocument()
            expect(screen.getByText(friend.name)).toBeInTheDocument()
        }

        await user.click(screen.getByRole("button", { name: "Log walk" }))
        await user.click(screen.getByRole("button", { name: "See all" }))
    })
})
