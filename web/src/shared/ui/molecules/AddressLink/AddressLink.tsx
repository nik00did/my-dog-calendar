import Icon from "@src/shared/ui/atoms/Icon"
import Link from "@src/shared/ui/atoms/Link"
import Text from "@src/shared/ui/atoms/Text"
import LinkCopyButton from "@src/shared/ui/molecules/LinkCopyButton"
import { joinClassNames } from "@src/shared/utils"
import type { AddressLinkProps } from "./types.ts"
import styles from "./AddressLink.module.css"

function AddressLink({
    label,
    href,
    className,
    as = "span",
    size = "md",
}: AddressLinkProps) {
    const url = href?.trim()
    const icon = <Icon name="location" className={styles.icon} />
    const linked = url ? <Link href={url}>{label}</Link> : null
    const copyControl = url ? <LinkCopyButton href={url} /> : null
    const content = (
        <>
            {icon}
            {linked ?? label}
            {copyControl}
        </>
    )

    if (as === "p") {
        return (
            <Text
                as="p"
                size={size}
                tone="muted"
                className={joinClassNames(styles.root, className)}
            >
                {content}
            </Text>
        )
    }

    return (
        <span className={joinClassNames(styles.root, className)}>
            {content}
        </span>
    )
}

export default AddressLink
