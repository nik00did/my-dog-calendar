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
    action,
}: SelectProps) {
    const id = useId()
    const fieldLabel = (
        <label htmlFor={id}>
            <Text as="span" size="sm" weight="medium">
                {label}
            </Text>
        </label>
    )

    const select = (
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
    )

    return (
        <div className={joinClassNames(styles.field, className)}>
            {fieldLabel}
            {action ? (
                <div className={styles.controlRow}>
                    {select}
                    {action}
                </div>
            ) : (
                select
            )}
        </div>
    )
}

export default Select
