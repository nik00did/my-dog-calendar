export type SegmentedControlOption = {
    value: string
    label: string
}

export type SegmentedControlProps = {
    label: string
    value: string
    onChange: (value: string) => void
    options: readonly SegmentedControlOption[]
    className?: string
}
