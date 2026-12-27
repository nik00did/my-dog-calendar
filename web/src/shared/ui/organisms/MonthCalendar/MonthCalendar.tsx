import Icon from "@src/shared/ui/atoms/Icon"
import Text from "@src/shared/ui/atoms/Text"
import { joinClassNames } from "@src/shared/utils"
import { MARKER_KINDS, WEEKDAY_LABELS } from "./constants.ts"
import { buildMonthGrid, formatMonthTitle } from "./helpers.ts"
import type { MonthCalendarProps } from "./types.ts"
import styles from "./MonthCalendar.module.css"

function MonthCalendar({
    year,
    month,
    today = new Date(),
    selectedDate,
    occupiedDays = [],
    onPrevMonth,
    onNextMonth,
    onSelectDay,
}: MonthCalendarProps) {
    const title = formatMonthTitle(year, month)
    const cells = buildMonthGrid(year, month, today)
    const weekCount = cells.length / 7
    const markersByDate = new Map(
        occupiedDays.map((entry) => [entry.date, entry.kinds]),
    )

    return (
        <section
            className={joinClassNames(
                styles.calendar,
                weekCount === 6 && styles.weeks6,
            )}
            data-weeks={weekCount}
            aria-label={title}
        >
            <div className={styles.header}>
                <button
                    type="button"
                    className={styles.shift}
                    aria-label="Previous month"
                    onClick={onPrevMonth}
                >
                    <Icon name="chevronLeft" />
                </button>
                <Text
                    as="h2"
                    size="lg"
                    weight="semibold"
                    className={styles.title}
                >
                    {title}
                </Text>
                <button
                    type="button"
                    className={styles.shift}
                    aria-label="Next month"
                    onClick={onNextMonth}
                >
                    <Icon name="chevronRight" />
                </button>
            </div>
            <div className={styles.weekdays}>
                {WEEKDAY_LABELS.map((label) => (
                    <Text
                        key={label}
                        className={styles.weekday}
                        size="xs"
                        tone="muted"
                        weight="medium"
                    >
                        {label}
                    </Text>
                ))}
            </div>
            <div className={styles.grid} role="grid" aria-label={title}>
                {cells.map((cell) => {
                    const kinds = markersByDate.get(cell.isoDate) ?? []

                    return (
                        <button
                            key={cell.isoDate}
                            type="button"
                            role="gridcell"
                            disabled={cell.isPast}
                            aria-current={cell.isToday ? "date" : undefined}
                            aria-pressed={selectedDate === cell.isoDate}
                            className={joinClassNames(
                                styles.day,
                                cell.inCurrentMonth ? null : styles.outside,
                                cell.isToday ? styles.today : null,
                                cell.isPast ? styles.past : null,
                                selectedDate === cell.isoDate
                                    ? styles.selected
                                    : null,
                            )}
                            onClick={() => onSelectDay?.(cell.isoDate)}
                        >
                            <span className={styles.number}>{cell.day}</span>
                            <span className={styles.markers}>
                                {MARKER_KINDS.filter((kind) =>
                                    kinds.includes(kind),
                                ).map((kind) => (
                                    <span
                                        key={kind}
                                        className={joinClassNames(
                                            styles.marker,
                                            styles[kind],
                                        )}
                                        data-kind={kind}
                                    />
                                ))}
                            </span>
                        </button>
                    )
                })}
            </div>
        </section>
    )
}

export default MonthCalendar
