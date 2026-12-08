import type { ElementType, ReactNode } from "react"
import styles from "./Text.module.css"

export type TextTone = "default" | "muted" | "accent"
export type TextSize = "xs" | "sm" | "md" | "lg" | "xl"

type TextProps = {
    as?: ElementType
    tone?: TextTone
    size?: TextSize
    weight?: "regular" | "medium" | "semibold"
    children: ReactNode
    className?: string
}

function Text({
    as: Component = "span",
    tone = "default",
    size = "md",
    weight = "regular",
    children,
    className,
}: TextProps) {
    const classes = [
        styles.text,
        styles[`tone-${tone}`],
        styles[`size-${size}`],
        styles[`weight-${weight}`],
        className,
    ]
        .filter(Boolean)
        .join(" ")

    return <Component className={classes}>{children}</Component>
}

export default Text
