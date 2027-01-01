import type { ReactNode } from "react"

export type SelectOption = {
    value: string
    label: string
}

export type SelectProps = {
    label: string
    value: string
    onChange: (value: string) => void
    options: readonly SelectOption[]
    name?: string
    className?: string
    action?: ReactNode
}
