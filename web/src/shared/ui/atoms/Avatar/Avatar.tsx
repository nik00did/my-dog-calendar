import { joinClassNames } from "@src/shared/utils"
import type { AvatarProps } from "./types.ts"
import styles from "./Avatar.module.css"

function Avatar({
    src,
    alt,
    fallbackColor,
    size = "md",
    className,
}: AvatarProps) {
    const classes = joinClassNames(
        styles.avatar,
        styles[`size-${size}`],
        className,
    )

    return (
        <span
            className={classes}
            style={
                fallbackColor
                    ? { backgroundColor: fallbackColor }
                    : undefined
            }
            role={src ? undefined : "img"}
            aria-label={src ? undefined : alt}
        >
            {src ? <img className={styles.image} src={src} alt={alt} /> : null}
        </span>
    )
}

export default Avatar
