import { useMemo, useState } from "react"
import Text from "@src/shared/ui/atoms/Text"
import MonthCalendar, { shiftMonth } from "@src/shared/ui/organisms/MonthCalendar"
import { createLocalStorageCalendarStore } from "@src/storage"
import { occupiedDaysFromEvents } from "./helpers.ts"
import styles from "./CalendarScreen.module.css"

const store = createLocalStorageCalendarStore()

function CalendarScreen() {
    const now = new Date()
    const [cursor, setCursor] = useState({
        year: now.getFullYear(),
        month: now.getMonth(),
    })
    const [selectedDate, setSelectedDate] = useState<string>()
    const occupiedDays = useMemo(
        () => occupiedDaysFromEvents(store.load().events),
        [],
    )

    return (
        <div className={styles.screen}>
            <Text as="h1" size="xl" weight="semibold">
                Calendar
            </Text>
            <MonthCalendar
                year={cursor.year}
                month={cursor.month}
                occupiedDays={occupiedDays}
                selectedDate={selectedDate}
                onSelectDay={setSelectedDate}
                onPrevMonth={() => {
                    setCursor((current) =>
                        shiftMonth(current.year, current.month, -1),
                    )
                }}
                onNextMonth={() => {
                    setCursor((current) =>
                        shiftMonth(current.year, current.month, 1),
                    )
                }}
            />
        </div>
    )
}

export default CalendarScreen
