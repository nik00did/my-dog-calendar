import { useId } from "react"
import Text from "@src/shared/ui/atoms/Text"
import { joinClassNames } from "@src/shared/utils"
import type { SegmentedControlProps } from "./types.ts"
import styles from "./SegmentedControl.module.css"

function SegmentedControl({
    label,
    value,
    onChange,
    options,
    className,
}: SegmentedControlProps) {
    const labelId = useId()

    return (
        <div className={joinClassNames(styles.field, className)}>
            <Text as="span" size="sm" weight="medium" id={labelId}>
                {label}
            </Text>
            <div
                className={styles.group}
                role="radiogroup"
                aria-labelledby={labelId}
            >
                {options.map((option) => (
                    <button
                        key={option.value}
                        type="button"
                        className={styles.option}
                        role="radio"
                        aria-checked={option.value === value}
                        onClick={() => onChange(option.value)}
                    >
                        {option.label}
                    </button>
                ))}
            </div>
        </div>
    )
}

export default SegmentedControl
