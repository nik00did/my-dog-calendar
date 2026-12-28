import { joinClassNames } from "@src/shared/utils"
import type { LinkProps } from "./types.ts"
import styles from "./Link.module.css"

function Link({
    href,
    children,
    className,
    tone = "muted",
    external = true,
}: LinkProps) {
    return (
        <a
            className={joinClassNames(
                styles.link,
                styles[`tone-${tone}`],
                className,
            )}
            href={href}
            {...(external
                ? {
                    target: "_blank",
                    rel: "noopener noreferrer",
                }
                : {})}
        >
            {children}
        </a>
    )
}

export default Link