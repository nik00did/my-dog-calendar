import { useEffect, useState } from "react"
import Button from "@src/shared/ui/atoms/Button"
import Icon from "@src/shared/ui/atoms/Icon"
import { joinClassNames } from "@src/shared/utils"
import type { LinkCopyButtonProps } from "./types.ts"
import styles from "./LinkCopyButton.module.css"

function LinkCopyButton({
    href,
    className,
    "aria-label": ariaLabel = "Copy link",
}: LinkCopyButtonProps) {
    const [copied, setCopied] = useState(false)

    useEffect(() => {
        if (!copied)
            return

        const timeoutId = window.setTimeout(() => {
            setCopied(false)
        }, 2000)

        return () => {
            window.clearTimeout(timeoutId)
        }
    }, [copied])

    async function copyHref() {
        try {
            await navigator.clipboard.writeText(href)
            setCopied(true)
        } catch {
            setCopied(false)
        }
    }

    return (
        <span className={joinClassNames(styles.root, className)}>
            <Button
                type="button"
                variant="icon"
                className={styles.button}
                aria-label={ariaLabel}
                onClick={() => {
                    void copyHref()
                }}
            >
                <Icon name={copied ? "check" : "copy"} className={styles.icon} />
            </Button>
            <span className={styles.status} role="status" aria-live="polite">
                {copied ? "Link copied" : ""}
            </span>
        </span>
    )
}

export default LinkCopyButton
