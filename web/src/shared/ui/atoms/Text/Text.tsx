import { joinClassNames } from "@src/shared/utils"
import type { TextProps } from "./types.ts"
import styles from "./Text.module.css"

function Text({
    as: Component = "span",
    tone = "default",
    size = "md",
    weight = "regular",
    children,
    className,
    id,
    role,
}: TextProps) {
    const classes = joinClassNames(
        styles.text,
        styles[`tone-${tone}`],
        styles[`size-${size}`],
        styles[`weight-${weight}`],
        className,
    )

    return (
        <Component id={id} role={role} className={classes}>
            {children}
        </Component>
    )
}

export default Text
