import { joinClassNames } from "@src/shared/utils"
import { ICON_PATHS } from "./constants.ts"
import type { IconProps } from "./types.ts"
import styles from "./Icon.module.css"

function Icon({ name, title, className }: IconProps) {
    const classes = joinClassNames(styles.icon, className)

    return (
        <svg
            className={classes}
            viewBox="0 0 24 24"
            aria-hidden={title ? undefined : true}
            role={title ? "img" : undefined}
        >
            {title ? <title>{title}</title> : null}
            <path
                d={ICON_PATHS[name]}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinejoin="round"
                strokeLinecap="round"
            />
        </svg>
    )
}

export default Icon
