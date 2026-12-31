import Spinner from "@src/shared/ui/atoms/Spinner"
import Text from "@src/shared/ui/atoms/Text"
import { joinClassNames } from "@src/shared/utils"
import type { LoadingStateProps } from "./types.ts"
import styles from "./LoadingState.module.css"

function LoadingState({
    label = "Loading…",
    spinnerSize = "md",
    className,
}: LoadingStateProps) {
    return (
        <div
            className={joinClassNames(styles.state, className)}
            aria-busy="true"
        >
            <Spinner size={spinnerSize} aria-label={label} />
            {label ? (
                <Text as="p" size="sm" tone="muted">
                    {label}
                </Text>
            ) : null}
        </div>
    )
}

export default LoadingState