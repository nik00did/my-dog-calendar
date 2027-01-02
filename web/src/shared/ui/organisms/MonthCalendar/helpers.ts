import type { MonthGridCell } from "./types.ts"

function pad2(value: number): string {
    return String(value).padStart(2, "0")
}

export function toIsoDate(year: number, monthIndex: number, day: number): string {
    return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`
}

export function formatMonthTitle(year: number, monthIndex: number): string {
    return new Date(year, monthIndex, 1).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
    })
}

export function shiftMonth(
    year: number,
    monthIndex: number,
    delta: number,
): { year: number; month: number } {
    const next = new Date(year, monthIndex + delta, 1)

    return {
        year: next.getFullYear(),
        month: next.getMonth(),
    }
}

function mondayWeekdayIndex(date: Date): number {
    return (date.getDay() + 6) % 7
}

export function buildMonthGrid(
    year: number,
    monthIndex: number,
    today: Date,
): MonthGridCell[] {
    const first = new Date(year, monthIndex, 1)
    const start = new Date(first)
    start.setDate(first.getDate() - mondayWeekdayIndex(first))

    const last = new Date(year, monthIndex + 1, 0)
    const end = new Date(last)
    end.setDate(last.getDate() + (6 - mondayWeekdayIndex(last)))

    const todayKey = toIsoDate(
        today.getFullYear(),
        today.getMonth(),
        today.getDate(),
    )
    const cells: MonthGridCell[] = []
    const cursor = new Date(start)

    while (cursor.getTime() <= end.getTime()) {
        const cursorYear = cursor.getFullYear()
        const cursorMonth = cursor.getMonth()
        const cursorDay = cursor.getDate()
        const isoDate = toIsoDate(cursorYear, cursorMonth, cursorDay)

        cells.push({
            isoDate,
            day: cursorDay,
            inCurrentMonth: cursorMonth === monthIndex && cursorYear === year,
            isToday: isoDate === todayKey,
        })

        cursor.setDate(cursor.getDate() + 1)
    }

    return cells
}
