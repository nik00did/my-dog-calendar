import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router-dom"
import AppRouter from "@src/app/router"
import App from "@src/app/App"
import { AppProviders } from "../helpers/appProviders.tsx"
import { mockMatchMedia } from "../helpers/matchMedia.ts"

function renderRouter(initialEntry = "/") {
    return render(
        <AppProviders>
            <MemoryRouter initialEntries={[initialEntry]}>
                <AppRouter />
            </MemoryRouter>
        </AppProviders>,
    )
}

describe("App shell", () => {
    it("defaults to the Home screen in the mobile shell", async () => {
        mockMatchMedia(false)
        renderRouter("/")

        expect(
            screen.getByRole("heading", { name: "Home" }),
        ).toBeInTheDocument()
        expect(screen.getByRole("navigation", { name: "Primary" })).toBeInTheDocument()
        expect(
            await screen.findByText("No upcoming events"),
        ).toBeInTheDocument()
    })

    it("navigates between primary routes", async () => {
        mockMatchMedia(false)
        const user = userEvent.setup()

        renderRouter("/")
        await screen.findByText("No upcoming events")

        await user.click(screen.getByRole("link", { name: "Calendar" }))
        expect(
            screen.getByRole("heading", { name: "Calendar" }),
        ).toBeInTheDocument()
        await screen.findByRole("gridcell", { current: "date" })

        await user.click(screen.getByRole("link", { name: "Dogs" }))
        expect(
            screen.getByRole("heading", { name: "Dogs" }),
        ).toBeInTheDocument()

        await user.click(screen.getByRole("link", { name: "Notes" }))
        expect(
            screen.getByRole("heading", { name: "Notes" }),
        ).toBeInTheDocument()
    })

    it("redirects unknown routes to Home", async () => {
        mockMatchMedia(false)
        renderRouter("/missing")

        expect(
            screen.getByRole("heading", { name: "Home" }),
        ).toBeInTheDocument()
        expect(
            await screen.findByText("No upcoming events"),
        ).toBeInTheDocument()
    })

    it("uses the desktop shell above the breakpoint", async () => {
        mockMatchMedia(true)
        renderRouter("/")

        expect(screen.getByText("Walks & pack")).toBeInTheDocument()
        expect(
            screen.getByRole("heading", { name: "Home" }),
        ).toBeInTheDocument()
        expect(
            await screen.findByText("No upcoming events"),
        ).toBeInTheDocument()
    })

    it("boots the full App tree", async () => {
        mockMatchMedia(false)
        render(<App />)

        expect(
            screen.getByRole("heading", { name: "Home" }),
        ).toBeInTheDocument()
        expect(
            await screen.findByText("No upcoming events"),
        ).toBeInTheDocument()
    })
})
