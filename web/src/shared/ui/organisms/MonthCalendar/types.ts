export type MonthCalendarMarkerKind = "walk" | "training"

export type OccupiedDay = {
    date: string
    kinds: readonly MonthCalendarMarkerKind[]
}

export type MonthCalendarProps = {
    year: number
    month: number
    today?: Date
    selectedDate?: string
    occupiedDays?: readonly OccupiedDay[]
    onPrevMonth: () => void
    onNextMonth: () => void
    onSelectDay?: (isoDate: string) => void
}

export type MonthGridCell = {
    isoDate: string
    day: number
    inCurrentMonth: boolean
    isToday: boolean
    isPast: boolean
}
