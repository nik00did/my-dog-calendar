import { joinClassNames } from "@src/shared/utils"
import type { ButtonProps } from "./types.ts"
import styles from "./Button.module.css"

function Button({
    variant = "primary",
    type = "button",
    onClick,
    disabled = false,
    className,
    "aria-label": ariaLabel,
    children,
}: ButtonProps) {
    return (
        <button
            type={type}
            className={joinClassNames(
                styles.button,
                styles[`variant-${variant}`],
                className,
            )}
            onClick={onClick}
            disabled={disabled}
            aria-label={ariaLabel}
        >
            {children}
        </button>
    )
}

export default Button
