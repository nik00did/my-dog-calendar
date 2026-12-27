import { useId } from "react"
import Text from "@src/shared/ui/atoms/Text"
import { joinClassNames } from "@src/shared/utils"
import type { TextAreaProps } from "./types.ts"
import styles from "./TextArea.module.css"

function TextArea({
    label,
    value,
    onChange,
    name,
    rows = 3,
    placeholder,
    className,
}: TextAreaProps) {
    const id = useId()

    return (
        <div className={joinClassNames(styles.field, className)}>
            <label htmlFor={id}>
                <Text as="span" size="sm" weight="medium">
                    {label}
                </Text>
            </label>
            <textarea
                id={id}
                className={styles.input}
                name={name}
                rows={rows}
                value={value}
                placeholder={placeholder}
                onChange={(event) => onChange(event.target.value)}
            />
        </div>
    )
}

export default TextArea
