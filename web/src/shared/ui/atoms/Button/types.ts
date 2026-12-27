import type { ReactNode } from "react"

export type ButtonVariant = "primary" | "ghost" | "icon"

export type ButtonProps = {
    variant?: ButtonVariant
    type?: "button" | "submit"
    onClick?: () => void
    disabled?: boolean
    className?: string
    "aria-label"?: string
    children: ReactNode
}
