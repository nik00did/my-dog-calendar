import Icon from "@src/shared/ui/atoms/Icon"
import Link from "@src/shared/ui/atoms/Link"
import Text from "@src/shared/ui/atoms/Text"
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
    const icon = <Icon name="location" className={styles.icon} />
    const linked = href ? <Link href={href}>{label}</Link> : null

    if (as === "p") {
        return (
            <Text
                as="p"
                size={size}
                tone="muted"
                className={joinClassNames(styles.root, className)}
            >
                {icon}
                {linked ?? label}
            </Text>
        )
    }

    return (
        <span className={joinClassNames(styles.root, className)}>
            {icon}
            {linked ?? label}
        </span>
    )
}

export default AddressLink