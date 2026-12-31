import { jest } from "@jest/globals"
import type { ReactElement } from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import CalendarStoreProvider from "@src/app/providers/CalendarStoreProvider"
import { createLocalStorageCalendarStore } from "@src/storage"

const isAuthRequired = jest.fn()
const ensureValidSession = jest.fn()
const loginWithPassword = jest.fn<
    (username: string, password: string) => Promise<{ ok: boolean; error?: string }>
>()

jest.unstable_mockModule("@src/auth", () => ({
    isAuthRequired,
    ensureValidSession,
    loginWithPassword,
    loginRedirectPath: (fromPath: string) =>
        `/login?from=${encodeURIComponent(fromPath.length > 0 ? fromPath : "/")}`,
    clearAuthToken: jest.fn(),
    getAuthToken: jest.fn(),
    setAuthToken: jest.fn(),
}))

const { default: LoginScreen } = await import("@src/screens/login")

function renderLogin(ui: ReactElement) {
    return render(
        <CalendarStoreProvider store={createLocalStorageCalendarStore()}>
            {ui}
        </CalendarStoreProvider>,
    )
}

describe("LoginScreen", () => {
    beforeEach(() => {
        isAuthRequired.mockReset()
        ensureValidSession.mockReset()
        loginWithPassword.mockReset()
    })

    it("redirects when a valid session already exists", () => {
        isAuthRequired.mockReturnValue(true)
        ensureValidSession.mockReturnValue(true)

        renderLogin(
            <MemoryRouter initialEntries={["/login?from=%2Fcalendar"]}>
                <Routes>
                    <Route path="login" element={<LoginScreen />} />
                    <Route path="calendar" element={<div>Calendar</div>} />
                </Routes>
            </MemoryRouter>,
        )

        expect(screen.getByText("Calendar")).toBeInTheDocument()
    })

    it("redirects home when API auth is not required", () => {
        isAuthRequired.mockReturnValue(false)

        renderLogin(
            <MemoryRouter initialEntries={["/login"]}>
                <Routes>
                    <Route path="login" element={<LoginScreen />} />
                    <Route index element={<div>Home</div>} />
                </Routes>
            </MemoryRouter>,
        )

        expect(screen.getByText("Home")).toBeInTheDocument()
    })

    it("ignores unsafe redirect targets", () => {
        isAuthRequired.mockReturnValue(true)
        ensureValidSession.mockReturnValue(true)

        renderLogin(
            <MemoryRouter initialEntries={["/login?from=%2F%2Fevil.com"]}>
                <Routes>
                    <Route path="login" element={<LoginScreen />} />
                    <Route index element={<div>Home</div>} />
                </Routes>
            </MemoryRouter>,
        )

        expect(screen.getByText("Home")).toBeInTheDocument()
    })

    it("submits credentials and navigates to the redirect target", async () => {
        const user = userEvent.setup()

        isAuthRequired.mockReturnValue(true)
        ensureValidSession.mockReturnValue(false)
        loginWithPassword.mockResolvedValue({ ok: true })

        renderLogin(
            <MemoryRouter initialEntries={["/login?from=%2Fcalendar"]}>
                <Routes>
                    <Route path="login" element={<LoginScreen />} />
                    <Route path="calendar" element={<div>Calendar</div>} />
                </Routes>
            </MemoryRouter>,
        )

        await user.type(screen.getByLabelText("Username"), "julnik")
        await user.type(screen.getByLabelText("Password"), "secret")
        await user.click(screen.getByRole("button", { name: "Sign in" }))

        await waitFor(() => {
            expect(screen.getByText("Calendar")).toBeInTheDocument()
        })

        expect(loginWithPassword).toHaveBeenCalledWith("julnik", "secret")
    })

    it("toggles password visibility on the login field", async () => {
        const user = userEvent.setup()

        isAuthRequired.mockReturnValue(true)
        ensureValidSession.mockReturnValue(false)

        renderLogin(
            <MemoryRouter initialEntries={["/login"]}>
                <Routes>
                    <Route path="login" element={<LoginScreen />} />
                </Routes>
            </MemoryRouter>,
        )

        const field = screen.getByLabelText("Password")

        expect(field).toHaveAttribute("type", "password")

        await user.click(screen.getByRole("button", { name: "Show password" }))

        expect(field).toHaveAttribute("type", "text")

        await user.click(screen.getByRole("button", { name: "Hide password" }))

        expect(field).toHaveAttribute("type", "password")
    })

    it("shows an error when login fails", async () => {
        const user = userEvent.setup()

        isAuthRequired.mockReturnValue(true)
        ensureValidSession.mockReturnValue(false)
        loginWithPassword.mockResolvedValue({
            ok: false,
            error: "invalid credentials",
        })

        renderLogin(
            <MemoryRouter initialEntries={["/login"]}>
                <Routes>
                    <Route path="login" element={<LoginScreen />} />
                </Routes>
            </MemoryRouter>,
        )

        await user.type(screen.getByLabelText("Username"), "julnik")
        await user.type(screen.getByLabelText("Password"), "nope")
        await user.click(screen.getByRole("button", { name: "Sign in" }))

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "invalid credentials",
        )
    })
})