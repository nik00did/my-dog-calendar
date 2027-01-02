import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import MonthCalendar from "@src/shared/ui/organisms/MonthCalendar"
import {
    buildMonthGrid,
    formatMonthTitle,
    shiftMonth,
} from "@src/shared/ui/organisms/MonthCalendar/helpers.ts"

describe("MonthCalendar helpers", () => {
    it("builds a Monday-first May 2025 grid", () => {
        const cells = buildMonthGrid(2025, 4, new Date(2025, 4, 14))

        expect(formatMonthTitle(2025, 4)).toBe("May 2025")
        expect(cells).toHaveLength(35)
        expect(cells[0]).toMatchObject({
            isoDate: "2025-04-28",
            inCurrentMonth: false,
        })
        expect(cells[3]).toMatchObject({
            isoDate: "2025-05-01",
            inCurrentMonth: true,
        })
        expect(cells.find((cell) => cell.isoDate === "2025-05-14")).toMatchObject({
            isToday: true,
        })
    })

    it("shifts months across year boundaries", () => {
        expect(shiftMonth(2025, 0, -1)).toEqual({ year: 2024, month: 11 })
        expect(shiftMonth(2025, 11, 1)).toEqual({ year: 2026, month: 0 })
    })
})

describe("MonthCalendar", () => {
    it("renders today, occupancy dots, and month navigation", async () => {
        const user = userEvent.setup()
        const onPrevMonth = jest.fn()
        const onNextMonth = jest.fn()

        render(
            <MonthCalendar
                year={2025}
                month={4}
                today={new Date(2025, 4, 14)}
                occupiedDays={[
                    { date: "2025-05-06", kinds: ["walk"] },
                    { date: "2025-05-10", kinds: ["training"] },
                    { date: "2025-05-12", kinds: ["walk", "training"] },
                ]}
                onPrevMonth={onPrevMonth}
                onNextMonth={onNextMonth}
            />,
        )

        expect(
            screen.getByRole("heading", { name: "May 2025" }),
        ).toBeInTheDocument()
        expect(
            [...screen.getByText("Mon").parentElement!.children].map(
                (node) => node.textContent,
            ),
        ).toEqual(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"])
        expect(screen.getByRole("gridcell", { current: "date" })).toHaveTextContent(
            "14",
        )
        expect(screen.getByText("6").parentElement?.querySelector("[data-kind=walk]")).toBeTruthy()
        expect(
            screen.getByText("10").parentElement?.querySelector("[data-kind=training]"),
        ).toBeTruthy()

        await user.click(screen.getByRole("button", { name: "Previous month" }))
        await user.click(screen.getByRole("button", { name: "Next month" }))

        expect(onPrevMonth).toHaveBeenCalledTimes(1)
        expect(onNextMonth).toHaveBeenCalledTimes(1)
    })

    it("marks a six-week month so cells can compact", () => {
        const { rerender } = render(
            <MonthCalendar
                year={2025}
                month={4}
                today={new Date(2025, 4, 14)}
                onPrevMonth={() => {}}
                onNextMonth={() => {}}
            />,
        )

        expect(
            screen.getByRole("region", { name: "May 2025" }),
        ).toHaveAttribute("data-weeks", "5")

        rerender(
            <MonthCalendar
                year={2026}
                month={7}
                today={new Date(2026, 7, 1)}
                onPrevMonth={() => {}}
                onNextMonth={() => {}}
            />,
        )

        expect(
            screen.getByRole("region", { name: "August 2026" }),
        ).toHaveAttribute("data-weeks", "6")
    })

    it("selects a day when a cell is pressed", async () => {
        const user = userEvent.setup()
        const onSelectDay = jest.fn()

        render(
            <MonthCalendar
                year={2025}
                month={4}
                today={new Date(2025, 4, 14)}
                selectedDate="2025-05-14"
                onPrevMonth={() => {}}
                onNextMonth={() => {}}
                onSelectDay={onSelectDay}
            />,
        )

        await user.click(screen.getByRole("gridcell", { current: "date" }))

        expect(onSelectDay).toHaveBeenCalledWith("2025-05-14")
        expect(
            screen.getByRole("gridcell", { current: "date" }),
        ).toHaveAttribute("aria-pressed", "true")
    })

    it("selects past days for day preview", async () => {
        const user = userEvent.setup()
        const onSelectDay = jest.fn()

        render(
            <MonthCalendar
                year={2025}
                month={4}
                today={new Date(2025, 4, 14)}
                onPrevMonth={() => {}}
                onNextMonth={() => {}}
                onSelectDay={onSelectDay}
            />,
        )

        const past = screen.getByText("6").closest("button")
        const upcoming = screen.getByText("15").closest("button")

        expect(past).toBeEnabled()
        expect(upcoming).toBeEnabled()

        await user.click(past!)
        expect(onSelectDay).toHaveBeenCalledWith("2025-05-06")

        await user.click(upcoming!)
        expect(onSelectDay).toHaveBeenCalledWith("2025-05-15")
    })
})
