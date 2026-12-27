import { useState, type FormEvent } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { DEFAULT_EVENT_TYPE, type CalendarEventType } from "@src/domain"
import Button from "@src/shared/ui/atoms/Button"
import Icon from "@src/shared/ui/atoms/Icon"
import Select from "@src/shared/ui/atoms/Select"
import Text from "@src/shared/ui/atoms/Text"
import TextArea from "@src/shared/ui/atoms/TextArea"
import TextInput from "@src/shared/ui/atoms/TextInput"
import SegmentedControl from "@src/shared/ui/molecules/SegmentedControl"
import {
    DEFAULT_EVENT_TIME,
    EVENT_TYPE_OPTIONS,
    MOCK_FRIEND_OPTIONS,
} from "./constants.ts"
import { resolveEventDate } from "./helpers.ts"
import styles from "./EventFormScreen.module.css"

function EventFormScreen() {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const [eventType, setEventType] =
        useState<CalendarEventType>(DEFAULT_EVENT_TYPE)
    const [date, setDate] = useState(() =>
        resolveEventDate(searchParams.get("date"), new Date()),
    )
    const [time, setTime] = useState(DEFAULT_EVENT_TIME)
    const [friendId, setFriendId] = useState("")
    const [location, setLocation] = useState("")
    const [notes, setNotes] = useState("")

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
    }

    return (
        <div className={styles.screen}>
            <header className={styles.header}>
                <Button
                    variant="icon"
                    className={styles.back}
                    aria-label="Back"
                    onClick={() => navigate("/calendar")}
                >
                    <Icon name="chevronLeft" />
                </Button>
                <Text
                    as="h1"
                    size="xl"
                    weight="semibold"
                    className={styles.title}
                >
                    New event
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
                <div className={styles.when}>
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
                </div>
                <Select
                    label="Friends"
                    name="friends"
                    value={friendId}
                    onChange={setFriendId}
                    options={MOCK_FRIEND_OPTIONS}
                />
                <TextInput
                    label="Location"
                    name="location"
                    value={location}
                    placeholder="Park, trail…"
                    onChange={setLocation}
                />
                <TextArea
                    label="Notes"
                    name="notes"
                    value={notes}
                    onChange={setNotes}
                />
                <Button type="submit" className={styles.save}>
                    Save
                </Button>
            </form>
        </div>
    )
}

export default EventFormScreen
