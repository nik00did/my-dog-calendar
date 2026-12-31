import { jest } from "@jest/globals"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createCalendarEvent } from "@src/domain"
import config from "@src/config"
import CalendarStoreProvider, {
    useCalendarStore,
    useCalendarStoreRevision,
} from "@src/app/providers/CalendarStoreProvider"

function Consumer() {
    const store = useCalendarStore()

    return <div>{typeof store.load}</div>
}

describe("CalendarStoreProvider", () => {
    it("provides the calendar store to descendants", () => {
        render(
            <CalendarStoreProvider>
                <Consumer />
            </CalendarStoreProvider>,
        )

        expect(screen.getByText("function")).toBeInTheDocument()
    })

    it("throws when useCalendarStore is used outside the provider", () => {
        const consoleError = jest
            .spyOn(console, "error")
            .mockImplementation(() => {})

        expect(() => render(<Consumer />)).toThrow(
            "useCalendarStore must be used within CalendarStoreProvider",
        )

        consoleError.mockRestore()
    })

    it("bumps revision when the default synced store mutates", async () => {
        const user = userEvent.setup()
        const urlSpy = jest
            .spyOn(config.api, "url", "get")
            .mockReturnValue("http://api.test")
        const fetchSpy = jest.spyOn(globalThis, "fetch").mockResolvedValue({
            ok: true,
            status: 204,
        } as Response)

        function SaveProbe() {
            const store = useCalendarStore()
            const revision = useCalendarStoreRevision()

            return (
                <div>
                    <span>rev-{revision}</span>
                    <button
                        type="button"
                        onClick={() =>
                            void store.saveEvent(
                                createCalendarEvent({
                                    dateTime: "2026-06-01T10:00:00.000Z",
                                }),
                            )
                        }
                    >
                        Save event
                    </button>
                </div>
            )
        }

        render(
            <CalendarStoreProvider>
                <SaveProbe />
            </CalendarStoreProvider>,
        )

        expect(screen.getByText("rev-0")).toBeInTheDocument()
        await user.click(screen.getByRole("button", { name: "Save event" }))

        await waitFor(() => {
            expect(screen.getByText("rev-1")).toBeInTheDocument()
        })

        urlSpy.mockRestore()
        fetchSpy.mockRestore()
    })
})