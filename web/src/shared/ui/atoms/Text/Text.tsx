import type { TextProps } from "./types.ts"
import styles from "./Text.module.css"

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
