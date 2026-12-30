import { useId } from "react"
import Text from "@src/shared/ui/atoms/Text"
import { joinClassNames } from "@src/shared/utils"
import type { TextInputProps } from "./types.ts"
import styles from "./TextInput.module.css"

function TextInput({
    label,
    value,
    onChange,
    type = "text",
    name,
    placeholder,
    className,
    autoComplete,
}: TextInputProps) {
    const id = useId()

    return (
        <div className={joinClassNames(styles.field, className)}>
            <label htmlFor={id}>
                <Text as="span" size="sm" weight="medium">
                    {label}
                </Text>
            </label>
            <input
                id={id}
                className={styles.input}
                type={type}
                name={name}
                value={value}
                placeholder={placeholder}
                autoComplete={autoComplete}
                onChange={(event) => onChange(event.target.value)}
            />
        </div>
    )
}

export default TextInput
