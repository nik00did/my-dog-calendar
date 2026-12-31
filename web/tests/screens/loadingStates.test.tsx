import { jest } from "@jest/globals"
import type { ReactNode } from "react"
import { render, screen } from "@testing-library/react"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import ThemeProvider from "@src/app/providers/ThemeProvider"
import { createLocalStorageCalendarStore } from "@src/storage/localStorage.ts"

const store = createLocalStorageCalendarStore()

jest.unstable_mockModule("@src/app/providers/CalendarStoreProvider", () => ({
    default: ({ children }: { children: ReactNode }) => children,
    useCalendarStore: () => store,
    useCalendarStoreRevision: () => 0,
    useSnapshotReady: () => false,
    useEnsureSnapshotHydrated: () => async () => {},
}))

const HomeScreen = (await import("@src/screens/home")).default
const CalendarScreen = (await import("@src/screens/calendar")).default
const DayPreviewScreen = (await import("@src/screens/dayPreview")).default
const EventFormScreen = (await import("@src/screens/event")).default

function renderScreen(ui: ReactNode, path: string) {
    return render(
        <ThemeProvider>
            <MemoryRouter initialEntries={[path]}>
                <Routes>
                    <Route path="/" element={ui} />
                    <Route path="/calendar" element={ui} />
                    <Route
                        path="/calendar/day/:date"
                        element={ui}
                    />
                    <Route path="/calendar/new" element={ui} />
                    <Route path="/calendar/:eventId/edit" element={ui} />
                </Routes>
            </MemoryRouter>
        </ThemeProvider>,
    )
}

describe("snapshot loading states", () => {
    it("shows loading copy on home while the snapshot hydrates", () => {
        renderScreen(<HomeScreen />, "/")

        expect(
            screen.getByRole("status", { name: "Loading calendar…" }),
        ).toBeInTheDocument()
    })

    it("shows loading copy on the calendar while the snapshot hydrates", () => {
        renderScreen(<CalendarScreen />, "/calendar")

        expect(
            screen.getByRole("status", { name: "Loading calendar…" }),
        ).toBeInTheDocument()
    })

    it("shows loading copy on day preview while the snapshot hydrates", () => {
        renderScreen(<DayPreviewScreen />, "/calendar/day/2026-05-06")

        expect(
            screen.getByRole("status", { name: "Loading day…" }),
        ).toBeInTheDocument()
    })

    it("shows loading copy on the event form while the snapshot hydrates", () => {
        renderScreen(<EventFormScreen />, "/calendar/new")

        expect(
            screen.getByRole("status", { name: "Loading calendar…" }),
        ).toBeInTheDocument()
    })

    it("shows loading copy on edit event while the snapshot hydrates", () => {
        renderScreen(<EventFormScreen />, "/calendar/event-1/edit")

        expect(
            screen.getByRole("status", { name: "Loading calendar…" }),
        ).toBeInTheDocument()
    })
})