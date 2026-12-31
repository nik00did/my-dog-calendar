import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import type { CalendarEvent } from "@src/domain"
import {
    useCalendarStore,
    useCalendarStoreRevision,
    useSnapshotReady,
} from "@src/app/providers/CalendarStoreProvider"
import type { DayPreviewViewMode } from "@src/shared/ui/molecules/DayPreviewHeader"
import LoadingState from "@src/shared/ui/molecules/LoadingState"
import DayPreviewHeader from "@src/shared/ui/molecules/DayPreviewHeader"
import EmptyDayPanel from "@src/shared/ui/molecules/EmptyDayPanel"
import DayEventList from "@src/shared/ui/organisms/DayEventList"
import DayScheduleTimeline from "@src/shared/ui/organisms/DayScheduleTimeline"
import { eventsOnDay, formatDayTitle, resolveDayParam } from "./helpers.ts"
import styles from "./DayPreviewScreen.module.css"

function DayPreviewScreen() {
    const store = useCalendarStore()
    const dataRevision = useCalendarStoreRevision()
    const snapshotReady = useSnapshotReady()
    const navigate = useNavigate()
    const { date: dateParam } = useParams()
    const isoDate = resolveDayParam(dateParam)
    const [view, setView] = useState<DayPreviewViewMode>("list")
    const [events, setEvents] = useState<CalendarEvent[]>([])
    const [revision, setRevision] = useState(0)

    useEffect(() => {
        if (!isoDate) {
            setEvents([])

            return
        }

        if (!snapshotReady)
            return

        let cancelled = false

        void store.load().then((snapshot) => {
            if (!cancelled)
                setEvents(eventsOnDay(snapshot.events, isoDate))
        })

        return () => {
            cancelled = true
        }
    }, [isoDate, revision, store, dataRevision, snapshotReady])

    useEffect(() => {
        if (!isoDate)
            navigate("/calendar", { replace: true })
    }, [isoDate, navigate])

    if (!isoDate)
        return null

    const title = formatDayTitle(isoDate)
    const empty = events.length === 0

    function goCreate() {
        navigate(`/calendar/new?date=${isoDate}`)
    }

    function openEdit(eventId: string) {
        navigate(`/calendar/${eventId}/edit`)
    }

    function handleDelete(eventId: string) {
        void store.removeEvent(eventId).then(() => {
            setRevision((current) => current + 1)
        })
    }

    return (
        <div className={styles.screen}>
            <div className={styles.header}>
                <DayPreviewHeader
                    title={title}
                    view={view}
                    showAdd
                    onBack={() => navigate("/calendar")}
                    onToggleView={() =>
                        setView((current) =>
                            current === "schedule" ? "list" : "schedule",
                        )
                    }
                    onAdd={goCreate}
                />
            </div>
            <div className={styles.body}>
                {!snapshotReady ? (
                    <LoadingState label="Loading day…" />
                ) : empty ? (
                    <EmptyDayPanel showAdd onAdd={goCreate} />
                ) : view === "schedule" ? (
                    <DayScheduleTimeline
                        events={events}
                        interactive
                        onOpenEvent={openEdit}
                    />
                ) : (
                    <DayEventList
                        events={events}
                        canMutate
                        onEdit={openEdit}
                        onDelete={handleDelete}
                    />
                )}
            </div>
        </div>
    )
}

export default DayPreviewScreen