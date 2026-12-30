import { jest } from "@jest/globals"
import { render, screen } from "@testing-library/react"
import { MemoryRouter, Route, Routes } from "react-router-dom"

const isAuthRequired = jest.fn()
const ensureValidSession = jest.fn()

jest.unstable_mockModule("@src/auth", () => ({
    isAuthRequired,
    ensureValidSession,
    loginRedirectPath: (fromPath: string) =>
        `/login?from=${encodeURIComponent(fromPath.length > 0 ? fromPath : "/")}`,
    clearAuthToken: jest.fn(),
}))

const { default: RequireAuth } = await import("@src/app/auth/RequireAuth")

function renderRoutes(initialEntry = "/") {
    render(
        <MemoryRouter initialEntries={[initialEntry]}>
            <Routes>
                <Route path="login" element={<div>Login page</div>} />
                <Route element={<RequireAuth />}>
                    <Route index element={<div>Protected home</div>} />
                    <Route path="calendar" element={<div>Calendar</div>} />
                </Route>
            </Routes>
        </MemoryRouter>,
    )
}

describe("RequireAuth", () => {
    beforeEach(() => {
        isAuthRequired.mockReset()
        ensureValidSession.mockReset()
    })

    it("renders child routes when API auth is not required", () => {
        isAuthRequired.mockReturnValue(false)

        renderRoutes()

        expect(screen.getByText("Protected home")).toBeInTheDocument()
    })

    it("redirects to login when the session is invalid", () => {
        isAuthRequired.mockReturnValue(true)
        ensureValidSession.mockReturnValue(false)

        renderRoutes("/calendar")

        expect(screen.getByText("Login page")).toBeInTheDocument()
    })

    it("renders child routes when the session is valid", () => {
        isAuthRequired.mockReturnValue(true)
        ensureValidSession.mockReturnValue(true)

        renderRoutes("/calendar")

        expect(screen.getByText("Calendar")).toBeInTheDocument()
    })
})