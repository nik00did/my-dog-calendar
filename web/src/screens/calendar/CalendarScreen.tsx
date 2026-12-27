import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import Button from "@src/shared/ui/atoms/Button"
import Icon from "@src/shared/ui/atoms/Icon"
import Text from "@src/shared/ui/atoms/Text"
import MonthCalendar, { shiftMonth } from "@src/shared/ui/organisms/MonthCalendar"
import { createLocalStorageCalendarStore } from "@src/storage"
import { occupiedDaysFromEvents } from "./helpers.ts"
import styles from "./CalendarScreen.module.css"

const store = createLocalStorageCalendarStore()

function CalendarScreen() {
    const navigate = useNavigate()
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

    function handleSelectDay(isoDate: string) {
        setSelectedDate(isoDate)
        navigate(`/calendar/new?date=${isoDate}`)
    }

    return (
        <div className={styles.screen}>
            <div className={styles.header}>
                <Text as="h1" size="xl" weight="semibold">
                    Calendar
                </Text>
                <Button
                    variant="icon"
                    aria-label="Add event"
                    onClick={() => navigate("/calendar/new")}
                >
                    <Icon name="plus" />
                </Button>
            </div>
            <MonthCalendar
                year={cursor.year}
                month={cursor.month}
                occupiedDays={occupiedDays}
                selectedDate={selectedDate}
                onSelectDay={handleSelectDay}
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
