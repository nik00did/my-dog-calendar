export type TextAreaProps = {
    label: string
    value: string
    onChange: (value: string) => void
    name?: string
    rows?: number
    placeholder?: string
    className?: string
}
