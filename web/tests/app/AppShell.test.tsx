import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router-dom"
import ThemeProvider from "@src/app/providers/ThemeProvider"
import AppRouter from "@src/app/router"
import App from "@src/app/App"
import { mockMatchMedia } from "../helpers/matchMedia.ts"

function renderRouter(initialEntry = "/") {
    return render(
        <ThemeProvider>
            <MemoryRouter initialEntries={[initialEntry]}>
                <AppRouter />
            </MemoryRouter>
        </ThemeProvider>,
    )
}

describe("App shell", () => {
    it("defaults to the Home screen in the mobile shell", () => {
        mockMatchMedia(false)
        renderRouter("/")

        expect(
            screen.getByRole("heading", { name: "Home" }),
        ).toBeInTheDocument()
        expect(screen.getByRole("navigation", { name: "Primary" })).toBeInTheDocument()
    })

    it("navigates between primary routes", async () => {
        mockMatchMedia(false)
        const user = userEvent.setup()

        renderRouter("/")

        await user.click(screen.getByRole("link", { name: "Calendar" }))
        expect(
            screen.getByRole("heading", { name: "Calendar" }),
        ).toBeInTheDocument()

        await user.click(screen.getByRole("link", { name: "Dogs" }))
        expect(
            screen.getByRole("heading", { name: "Dogs" }),
        ).toBeInTheDocument()

        await user.click(screen.getByRole("link", { name: "Notes" }))
        expect(
            screen.getByRole("heading", { name: "Notes" }),
        ).toBeInTheDocument()
    })

    it("redirects unknown routes to Home", () => {
        mockMatchMedia(false)
        renderRouter("/missing")

        expect(
            screen.getByRole("heading", { name: "Home" }),
        ).toBeInTheDocument()
    })

    it("uses the desktop shell above the breakpoint", () => {
        mockMatchMedia(true)
        renderRouter("/")

        expect(screen.getByText("Walks & pack")).toBeInTheDocument()
        expect(
            screen.getByRole("heading", { name: "Home" }),
        ).toBeInTheDocument()
    })

    it("boots the full App tree", () => {
        mockMatchMedia(false)
        render(<App />)

        expect(
            screen.getByRole("heading", { name: "Home" }),
        ).toBeInTheDocument()
    })
})
