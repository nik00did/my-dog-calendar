export type EventLocationValue = {
    locationId: string
    location: string
    locationLink: string
}

export type LocationBlockProps = {
    value: EventLocationValue
    onChange: (next: EventLocationValue) => void
}
