import { useId } from "react"
import Text from "@src/shared/ui/atoms/Text"
import { joinClassNames } from "@src/shared/utils"
import type { SelectProps } from "./types.ts"
import styles from "./Select.module.css"

function Select({
    label,
    value,
    onChange,
    options,
    name,
    className,
}: SelectProps) {
    const id = useId()

    return (
        <div className={joinClassNames(styles.field, className)}>
            <label htmlFor={id}>
                <Text as="span" size="sm" weight="medium">
                    {label}
                </Text>
            </label>
            <select
                id={id}
                className={styles.input}
                name={name}
                value={value}
                onChange={(event) => onChange(event.target.value)}
            >
                {options.map((option) => (
                    <option key={option.value || option.label} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </div>
    )
}

export default Select
