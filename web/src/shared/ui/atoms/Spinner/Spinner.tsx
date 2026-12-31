import { joinClassNames } from "@src/shared/utils"
import type { SpinnerProps } from "./types.ts"
import styles from "./Spinner.module.css"

function Spinner({
    size = "md",
    "aria-label": ariaLabel = "Loading",
    className,
}: SpinnerProps) {
    return (
        <span
            role="status"
            aria-label={ariaLabel}
            className={joinClassNames(
                styles.spinner,
                styles[`size-${size}`],
                className,
            )}
        />
    )
}

export default Spinner