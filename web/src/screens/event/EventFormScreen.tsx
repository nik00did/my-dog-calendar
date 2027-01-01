import { useEffect, useState, type FormEvent } from "react"
import { useNavigate, useParams, useSearchParams } from "react-router-dom"
import {
    createCalendarEvent,
    DEFAULT_EVENT_TYPE,
    type CalendarEvent,
    type CalendarEventType,
} from "@src/domain"
import {
    useCalendarStore,
    useSnapshotReady,
} from "@src/app/providers/CalendarStoreProvider"
import Button from "@src/shared/ui/atoms/Button"
import Icon from "@src/shared/ui/atoms/Icon"
import Select from "@src/shared/ui/atoms/Select"
import Text from "@src/shared/ui/atoms/Text"
import TextArea from "@src/shared/ui/atoms/TextArea"
import TextInput from "@src/shared/ui/atoms/TextInput"
import LoadingState from "@src/shared/ui/molecules/LoadingState"
import SegmentedControl from "@src/shared/ui/molecules/SegmentedControl"
import LocationBlock, { EMPTY_EVENT_LOCATION } from "./LocationBlock"
import {
    DEFAULT_EVENT_DURATION,
    DEFAULT_EVENT_TIME,
    DEFAULT_EVENT_TRAVEL,
    EVENT_TYPE_OPTIONS,
    MOCK_FRIEND_OPTIONS,
} from "./constants.ts"
import {
    eventDateTime,
    formValuesFromEvent,
    optionalDurationMinutesFromClock,
    optionalText,
    resolveEventDate,
} from "./helpers.ts"
import styles from "./EventFormScreen.module.css"

function initialFormValues(
    existing: CalendarEvent | undefined,
    dateParam: string | null,
) {
    if (existing)
        return formValuesFromEvent(existing)

    return {
        type: DEFAULT_EVENT_TYPE,
        date: resolveEventDate(dateParam, new Date()),
        time: DEFAULT_EVENT_TIME,
        duration: DEFAULT_EVENT_DURATION,
        travel: DEFAULT_EVENT_TRAVEL,
        location: "",
        locationLink: "",
        locationId: "",
        notes: "",
    }
}

function EventFormScreen() {
    const store = useCalendarStore()
    const snapshotReady = useSnapshotReady()
    const navigate = useNavigate()
    const { eventId } = useParams()
    const [searchParams] = useSearchParams()
    const [existing, setExisting] = useState<CalendarEvent | undefined>()
    const [editResolved, setEditResolved] = useState(!eventId)
    const initial = initialFormValues(existing, searchParams.get("date"))
    const [eventType, setEventType] = useState<CalendarEventType>(initial.type)
    const [date, setDate] = useState(initial.date)
    const [time, setTime] = useState(initial.time)
    const [duration, setDuration] = useState(initial.duration)
    const [travel, setTravel] = useState(initial.travel)
    const [friendId, setFriendId] = useState("")
    const [eventLocation, setEventLocation] = useState(EMPTY_EVENT_LOCATION)
    const [notes, setNotes] = useState(initial.notes)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        if (!snapshotReady)
            return

        let cancelled = false

        if (eventId)
            setEditResolved(false)
        else
            setEditResolved(true)

        void store.load().then((snapshot) => {
            if (cancelled)
                return

            if (!eventId) {
                setExisting(undefined)

                return
            }

            const found = snapshot.events.find((event) => event.id === eventId)

            setExisting(found)
            setEditResolved(true)

            if (!found)
                navigate("/calendar", { replace: true })
        })

        return () => {
            cancelled = true
        }
    }, [eventId, navigate, snapshotReady, store])

    useEffect(() => {
        if (!existing)
            return

        const values = formValuesFromEvent(existing)

        setEventType(values.type)
        setDate(values.date)
        setTime(values.time)
        setDuration(values.duration)
        setTravel(values.travel)
        setEventLocation({
            locationId: values.locationId,
            location: values.location,
            locationLink: values.locationLink,
        })
        setNotes(values.notes)
    }, [existing])

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const next = {
            dateTime: eventDateTime(date, time),
            type: eventType,
            durationMinutes: optionalDurationMinutesFromClock(duration),
            travelMinutes: optionalDurationMinutesFromClock(travel),
            location: optionalText(eventLocation.location),
            locationLink: optionalText(eventLocation.locationLink),
            locationId: optionalText(eventLocation.locationId),
            notes: optionalText(notes),
        }

        setSaving(true)

        const save = existing
            ? store.saveEvent({
                ...existing,
                ...next,
                updatedAt: new Date().toISOString(),
            })
            : store.saveEvent(createCalendarEvent(next))

        void save
            .then(() => {
                navigate("/calendar")
            })
            .finally(() => {
                setSaving(false)
            })
    }

    function handleDelete(id: string) {
        setSaving(true)

        void store.removeEvent(id).then(() => {
            navigate("/calendar")
        })
    }

    if (!snapshotReady)
        return <LoadingState label="Loading calendar…" />

    if (eventId && !editResolved)
        return <LoadingState label="Loading event…" />

    if (eventId && editResolved && !existing)
        return null

    return (
        <div className={styles.screen}>
            <header className={styles.header}>
                <Button
                    variant="icon"
                    className={styles.back}
                    aria-label="Back"
                    onClick={() => navigate("/calendar")} // TODO handle back button back to history, not navigate to calendar
                >
                    <Icon name="chevronLeft" />
                </Button>
                <Text
                    as="h1"
                    size="xl"
                    weight="semibold"
                    className={styles.title}
                >
                    {existing ? "Edit event" : "New event"}
                </Text>
            </header>

            <form className={styles.form} onSubmit={handleSubmit}>
                <SegmentedControl
                    label="Type"
                    value={eventType}
                    onChange={(value) =>
                        setEventType(value as CalendarEventType)
                    }
                    options={EVENT_TYPE_OPTIONS}
                />
                <TextInput
                    label="Date"
                    type="date"
                    name="date"
                    value={date}
                    onChange={setDate}
                />
                <TextInput
                    label="Time"
                    type="time"
                    name="time"
                    value={time}
                    onChange={setTime}
                />
                <TextInput
                    label="Duration"
                    type="time"
                    name="duration"
                    value={duration}
                    onChange={setDuration}
                />
                <TextInput
                    label="Travel time"
                    type="time"
                    name="travel"
                    value={travel}
                    onChange={setTravel}
                />
                <Select
                    label="Friends"
                    name="friends"
                    value={friendId}
                    onChange={setFriendId}
                    options={MOCK_FRIEND_OPTIONS}
                />
                <LocationBlock
                    value={eventLocation}
                    onChange={setEventLocation}
                />
                <TextArea
                    label="Notes"
                    name="notes"
                    value={notes}
                    onChange={setNotes}
                />
                <div className={styles.actions}>
                    {existing ? (
                        <Button
                            type="button"
                            variant="ghost"
                            className={styles.delete}
                            disabled={saving}
                            onClick={() => handleDelete(existing.id)}
                        >
                            Delete
                        </Button>
                    ) : null}
                    <Button
                        type="submit"
                        className={styles.save}
                        disabled={saving}
                    >
                        {saving ? "Saving…" : "Save"}
                    </Button>
                </div>
            </form>
        </div>
    )
}

export default EventFormScreen
