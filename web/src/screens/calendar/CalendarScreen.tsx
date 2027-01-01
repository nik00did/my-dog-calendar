import { useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import type { CalendarEvent } from "@src/domain"
import {
    useCalendarStore,
    useCalendarStoreRevision,
    useSnapshotReady,
} from "@src/app/providers/CalendarStoreProvider"
import Button from "@src/shared/ui/atoms/Button"
import Icon from "@src/shared/ui/atoms/Icon"
import Text from "@src/shared/ui/atoms/Text"
import LoadingState from "@src/shared/ui/molecules/LoadingState"
import MonthCalendar, { shiftMonth } from "@src/shared/ui/organisms/MonthCalendar"
import { occupiedDaysFromEvents } from "./helpers.ts"
import styles from "./CalendarScreen.module.css"

function CalendarScreen() {
    const store = useCalendarStore()
    const dataRevision = useCalendarStoreRevision()
    const snapshotReady = useSnapshotReady()
    const navigate = useNavigate()
    const location = useLocation()
    const now = new Date()
    const [cursor, setCursor] = useState({
        year: now.getFullYear(),
        month: now.getMonth(),
    })
    const [selectedDate, setSelectedDate] = useState<string>()
    const [events, setEvents] = useState<CalendarEvent[]>()

    useEffect(() => {
        if (!snapshotReady)
            return

        let cancelled = false

        void store.load().then((snapshot) => {
            if (!cancelled)
                setEvents(snapshot.events)
        })

        return () => {
            cancelled = true
        }
    }, [store, location.key, dataRevision, snapshotReady])

    const occupiedDays = events ? occupiedDaysFromEvents(events) : []

    function handleSelectDay(isoDate: string) {
        setSelectedDate(isoDate)
        navigate(`/calendar/day/${isoDate}`)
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
            {!snapshotReady || events === undefined ? (
                <LoadingState label="Loading calendar…" />
            ) : (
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
            )}
        </div>
    )
}

export default CalendarScreen