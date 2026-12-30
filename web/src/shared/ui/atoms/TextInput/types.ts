export type TextInputType = "text" | "date" | "time" | "password"

export type TextInputProps = {
    label: string
    value: string
    onChange: (value: string) => void
    type?: TextInputType
    name?: string
    placeholder?: string
    className?: string
    autoComplete?: string
}
