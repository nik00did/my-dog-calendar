import { render, screen } from "@testing-library/react"
import CalendarStoreProvider, {
    useCalendarStore,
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
})