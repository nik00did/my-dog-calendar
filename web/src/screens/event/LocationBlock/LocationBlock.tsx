import { useEffect, useState } from "react"
import {
    createSavedLocation,
    type SavedLocation,
} from "@src/domain"
import { useCalendarStore } from "@src/app/providers/CalendarStoreProvider"
import Button from "@src/shared/ui/atoms/Button"
import Icon from "@src/shared/ui/atoms/Icon"
import Select from "@src/shared/ui/atoms/Select"
import Spinner from "@src/shared/ui/atoms/Spinner"
import TextInput from "@src/shared/ui/atoms/TextInput"
import { locationSelectOptions, optionalText } from "../helpers.ts"
import type { EventLocationValue, LocationBlockProps } from "./types.ts"
import styles from "./LocationBlock.module.css"

export const EMPTY_EVENT_LOCATION: EventLocationValue = {
    locationId: "",
    location: "",
    locationLink: "",
}

function valueFromLocation(
    next: SavedLocation | undefined,
): EventLocationValue {
    if (!next)
        return EMPTY_EVENT_LOCATION

    return {
        locationId: next.id,
        location: next.name,
        locationLink: next.link ?? "",
    }
}

function LocationBlock({ value, onChange }: LocationBlockProps) {
    const store = useCalendarStore()
    const [locations, setLocations] = useState<SavedLocation[]>([])
    const [catalogReady, setCatalogReady] = useState(false)
    const [adding, setAdding] = useState(false)
    const [saving, setSaving] = useState(false)
    const [draftName, setDraftName] = useState("")
    const [draftLink, setDraftLink] = useState("")
    const selectedId = locations.some((item) => item.id === value.locationId)
        ? value.locationId
        : ""

    useEffect(() => {
        let cancelled = false

        void store.load().then((snapshot) => {
            if (cancelled)
                return

            setLocations(snapshot.locations)
            setCatalogReady(true)
        })

        return () => {
            cancelled = true
        }
    }, [store])

    useEffect(() => {
        if (!catalogReady || value.locationId === "" || selectedId !== "")
            return

        onChange({ ...value, locationId: "" })
    }, [catalogReady, onChange, selectedId, value])

    function handleSelect(id: string) {
        onChange(
            valueFromLocation(locations.find((item) => item.id === id)),
        )
    }

    function handleToggleAdd() {
        setAdding((open) => {
            if (open) {
                setDraftName("")
                setDraftLink("")
            }

            return !open
        })
    }

    function handleAdd() {
        const created = createSavedLocation({
            name: draftName.trim(),
            link: optionalText(draftLink),
        })

        setSaving(true)

        void store
            .saveLocation(created)
            .then(() => store.load())
            .then((snapshot) => {
                setLocations(snapshot.locations)
                onChange(valueFromLocation(created))
                setDraftName("")
                setDraftLink("")
                setAdding(false)
            })
            .finally(() => {
                setSaving(false)
            })
    }

    return (
        <div className={styles.block} aria-busy={!catalogReady}>
            <Select
                label="Location"
                name="locationId"
                value={selectedId}
                onChange={handleSelect}
                options={locationSelectOptions(locations)}
                action={
                    <Button
                        variant="icon"
                        className={styles.toggle}
                        aria-label={
                            adding ? "Cancel new location" : "Add new location"
                        }
                        disabled={saving}
                        onClick={handleToggleAdd}
                    >
                        <Icon name={adding ? "minus" : "plus"} />
                    </Button>
                }
            />
            {saving ? (
                <div className={styles.saving}>
                    <Spinner size="sm" aria-label="Saving location…" />
                </div>
            ) : adding ? (
                <div className={styles.add}>
                    <TextInput
                        label="Location name"
                        name="location"
                        value={draftName}
                        placeholder="Park, trail…"
                        onChange={setDraftName}
                    />
                    <TextInput
                        label="Location link"
                        name="locationLink"
                        value={draftLink}
                        placeholder="Maps link or address"
                        onChange={setDraftLink}
                    />
                    <Button
                        type="button"
                        className={styles.addButton}
                        disabled={draftName.trim() === ""}
                        onClick={handleAdd}
                    >
                        Add location
                    </Button>
                </div>
            ) : null}
        </div>
    )
}

export default LocationBlock
