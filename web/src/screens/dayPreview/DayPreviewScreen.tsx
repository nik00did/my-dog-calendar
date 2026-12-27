import { useEffect, useMemo, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import type { DayPreviewViewMode } from "@src/shared/ui/molecules/DayPreviewHeader"
import DayPreviewHeader from "@src/shared/ui/molecules/DayPreviewHeader"
import EmptyDayPanel from "@src/shared/ui/molecules/EmptyDayPanel"
import DayEventList from "@src/shared/ui/organisms/DayEventList"
import DayScheduleTimeline from "@src/shared/ui/organisms/DayScheduleTimeline"
import { createLocalStorageCalendarStore } from "@src/storage"
import {
    canMutateDay,
    eventsOnDay,
    formatDayTitle,
    resolveDayParam,
} from "./helpers.ts"
import styles from "./DayPreviewScreen.module.css"

const store = createLocalStorageCalendarStore()

function DayPreviewScreen() {
    const navigate = useNavigate()
    const { date: dateParam } = useParams()
    const isoDate = resolveDayParam(dateParam)
    const [view, setView] = useState<DayPreviewViewMode>("list")
    const [revision, setRevision] = useState(0)

    const events = useMemo(() => {
        if (!isoDate)
            return []

        return eventsOnDay(store.load().events, isoDate)
    }, [isoDate, revision])

    useEffect(() => {
        if (!isoDate)
            navigate("/calendar", { replace: true })
    }, [isoDate, navigate])

    if (!isoDate)
        return null

    const canMutate = canMutateDay(isoDate)
    const title = formatDayTitle(isoDate)
    const empty = events.length === 0

    function goCreate() {
        navigate(`/calendar/new?date=${isoDate}`)
    }

    function openEdit(eventId: string) {
        navigate(`/calendar/${eventId}/edit`)
    }

    function handleDelete(eventId: string) {
        store.removeEvent(eventId)
        setRevision((current) => current + 1)
    }

    return (
        <div className={styles.screen}>
            <div className={styles.header}>
                <DayPreviewHeader
                    title={title}
                    view={view}
                    showAdd={canMutate}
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
                {empty ? (
                    <EmptyDayPanel showAdd={canMutate} onAdd={goCreate} />
                ) : view === "schedule" ? (
                    <DayScheduleTimeline
                        events={events}
                        interactive={canMutate}
                        onOpenEvent={openEdit}
                    />
                ) : (
                    <DayEventList
                        events={events}
                        canMutate={canMutate}
                        onEdit={openEdit}
                        onDelete={handleDelete}
                    />
                )}
            </div>
        </div>
    )
}

export default DayPreviewScreen