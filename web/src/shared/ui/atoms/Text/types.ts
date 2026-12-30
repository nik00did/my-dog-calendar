import type { ElementType, ReactNode } from "react"

export type TextTone = "default" | "muted" | "accent"
export type TextSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl"

export type TextProps = {
    as?: ElementType
    tone?: TextTone
    size?: TextSize
    weight?: "regular" | "medium" | "semibold"
    children: ReactNode
    className?: string
    id?: string
    role?: string
}
