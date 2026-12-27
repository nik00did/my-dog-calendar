import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router-dom"
import ThemeProvider from "@src/app/providers/ThemeProvider"
import AppRouter from "@src/app/router"
import { DEFAULT_EVENT_TIME } from "@src/screens/event/constants.ts"
import {
    isIsoDateKey,
    resolveEventDate,
} from "@src/screens/event/helpers.ts"
import { localDateKey } from "@src/shared/utils"
import { mockMatchMedia } from "../helpers/matchMedia.ts"

function renderApp(path: string) {
    mockMatchMedia(false)

    return render(
        <ThemeProvider>
            <MemoryRouter initialEntries={[path]}>
                <AppRouter />
            </MemoryRouter>
        </ThemeProvider>,
    )
}

describe("event date helpers", () => {
    const today = new Date(2026, 4, 6)

    it("accepts padded ISO calendar keys", () => {
        expect(isIsoDateKey("2026-05-06")).toBe(true)
        expect(isIsoDateKey("2026-5-6")).toBe(false)
        expect(isIsoDateKey("nope")).toBe(false)
    })

    it("uses the query date when valid and falls back to today", () => {
        expect(resolveEventDate("2026-12-25", today)).toBe("2026-12-25")
        expect(resolveEventDate("nope", today)).toBe("2026-05-06")
        expect(resolveEventDate(null, today)).toBe("2026-05-06")
        expect(resolveEventDate("", today)).toBe("2026-05-06")
    })
})

describe("EventFormScreen", () => {
    it("opens from the calendar plus button with today's date", async () => {
        const user = userEvent.setup()
        const today = localDateKey(new Date())

        renderApp("/calendar")

        await user.click(screen.getByRole("button", { name: "Add event" }))

        expect(
            screen.getByRole("heading", { name: "New event" }),
        ).toBeInTheDocument()
        expect(screen.getByRole("radio", { name: "Walk" })).toHaveAttribute(
            "aria-checked",
            "true",
        )
        expect(screen.getByLabelText("Date")).toHaveValue(today)
        expect(screen.getByLabelText("Time")).toHaveValue(DEFAULT_EVENT_TIME)
        expect(screen.getByLabelText("Friends")).toHaveValue("")
    })

    it("fills the date from a calendar day and returns with Back", async () => {
        const user = userEvent.setup()
        const today = localDateKey(new Date())

        renderApp("/calendar")

        await user.click(screen.getByRole("gridcell", { current: "date" }))

        expect(screen.getByLabelText("Date")).toHaveValue(today)

        await user.click(screen.getByRole("button", { name: "Back" }))
        expect(
            screen.getByRole("heading", { name: "Calendar" }),
        ).toBeInTheDocument()
    })

    it("prefills a valid date query and ignores an invalid one", () => {
        renderApp("/calendar/new?date=2026-05-06")
        expect(screen.getByLabelText("Date")).toHaveValue("2026-05-06")
    })

    it("falls back to today when the date query is invalid", () => {
        renderApp("/calendar/new?date=nope")
        expect(screen.getByLabelText("Date")).toHaveValue(
            localDateKey(new Date()),
        )
    })

    it("lets the fields change and keeps Save on the screen", async () => {
        const user = userEvent.setup()

        renderApp("/calendar/new?date=2026-05-06")

        await user.click(screen.getByRole("radio", { name: "Training" }))
        expect(screen.getByRole("radio", { name: "Training" })).toHaveAttribute(
            "aria-checked",
            "true",
        )

        await user.selectOptions(screen.getByLabelText("Friends"), "bella")
        expect(screen.getByLabelText("Friends")).toHaveValue("bella")

        await user.type(screen.getByLabelText("Location"), "Riverside Park")
        await user.type(screen.getByLabelText("Notes"), "Bring water")
        await user.clear(screen.getByLabelText("Time"))
        await user.type(screen.getByLabelText("Time"), "0930")

        expect(screen.getByLabelText("Location")).toHaveValue("Riverside Park")
        expect(screen.getByLabelText("Notes")).toHaveValue("Bring water")

        await user.click(screen.getByRole("button", { name: "Save" }))
        expect(
            screen.getByRole("heading", { name: "New event" }),
        ).toBeInTheDocument()
    })
})
